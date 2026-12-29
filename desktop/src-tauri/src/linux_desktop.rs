//! Linux desktop entry and icon theme integration.
//!
//! Wayland compositors resolve a window icon through the window's app id:
//! they look for a `.desktop` entry whose basename matches the app id and then
//! use that entry's `Icon=` name in the icon theme. Tauri uses
//! `com.connectfour.desktop` as the GTK app id (`enableGTKAppId`), so the
//! desktop entry must be named `com.connectfour.desktop.desktop`.
//!
//! Packaged builds get that entry from the Tauri bundler. Running from a
//! development build (or an unpackaged release binary) has no installed entry,
//! so this module writes one in the user's XDG data directory and installs the
//! matching hicolor icons. It does nothing when a desktop entry is already
//! installed by a package manager.

use std::env;
use std::fs;
use std::path::{Path, PathBuf};

use gtk::prelude::CssProviderExt;

const APP_ID: &str = "com.connectfour.desktop";
const ICON_NAME: &str = "connect-four-desktop";
const ENTRY_MARKER: &str = "X-Connect-Four-Desktop-Entry=1";

const ICONS: &[(u32, &[u8])] = &[
    (16, include_bytes!("../icons/16x16.png")),
    (32, include_bytes!("../icons/32x32.png")),
    (64, include_bytes!("../icons/64x64.png")),
    (128, include_bytes!("../icons/128x128.png")),
    (256, include_bytes!("../icons/256x256.png")),
    (512, include_bytes!("../icons/icon.png")),
];

/// Runs before Tauri initializes GTK.
///
/// GTK 3 sends GLib's program name as the Wayland `xdg_toplevel` app id, so
/// this must be set before the first window exists. The desktop entry and
/// icons are also installed before the window is mapped.
pub fn prepare() {
    glib::set_prgname(Some(APP_ID));
    if let Err(err) = try_ensure_desktop_integration() {
        eprintln!("warning: could not install the Linux desktop entry: {err}");
    }
}

pub fn style_option_menus() -> Result<(), glib::Error> {
    let Some(screen) = gtk::gdk::Screen::default() else {
        return Ok(());
    };
    // WebKitGTK renders native select popups as GTK tree views outside the web page.
    let style = gtk::CssProvider::new();
    style.load_from_data(
        b"
        treeview.view {
            background-color: #111a3a;
            color: #f4f7ff;
        }
        treeview.view:selected {
            background-color: #24345d;
            color: #9ffcf5;
        }
        treeview.view:disabled {
            color: #9badd8;
        }",
    )?;
    gtk::StyleContext::add_provider_for_screen(
        &screen,
        &style,
        gtk::STYLE_PROVIDER_PRIORITY_APPLICATION,
    );
    Ok(())
}

fn try_ensure_desktop_integration() -> Result<(), String> {
    let data_home = data_home()?;
    let desktop_file = format!("{APP_ID}.desktop");
    let user_entry = data_home.join("applications").join(&desktop_file);

    if system_entry_exists(&desktop_file) {
        return Ok(());
    }

    if let Ok(existing) = fs::read_to_string(&user_entry) {
        if !existing.contains(ENTRY_MARKER) {
            // Another installer owns this entry. Keep it untouched; it already
            // associates windows with the right icon.
            return Ok(());
        }
    }

    let content = desktop_entry_contents();
    if fs::read_to_string(&user_entry).ok().as_deref() != Some(content.as_str()) {
        write_file(&user_entry, content.as_bytes())?;
    }

    for &(size, bytes) in ICONS {
        let icon_path = data_home
            .join("icons")
            .join("hicolor")
            .join(format!("{size}x{size}"))
            .join("apps")
            .join(format!("{ICON_NAME}.png"));
        if fs::read(&icon_path).ok().as_deref() != Some(bytes) {
            write_file(&icon_path, bytes)?;
        }
    }

    Ok(())
}

fn data_home() -> Result<PathBuf, String> {
    if let Some(value) = env::var_os("XDG_DATA_HOME").filter(|value| !value.is_empty()) {
        return Ok(PathBuf::from(value));
    }
    match env::var_os("HOME").filter(|value| !value.is_empty()) {
        Some(home) => Ok(PathBuf::from(home).join(".local").join("share")),
        None => Err("neither XDG_DATA_HOME nor HOME is set".into()),
    }
}

fn system_entry_exists(desktop_file: &str) -> bool {
    let data_dirs = env::var_os("XDG_DATA_DIRS")
        .filter(|value| !value.is_empty())
        .map(|value| env::split_paths(&value).collect::<Vec<_>>())
        .unwrap_or_else(|| {
            vec![
                PathBuf::from("/usr/local/share"),
                PathBuf::from("/usr/share"),
            ]
        });

    data_dirs
        .into_iter()
        .any(|dir| dir.join("applications").join(desktop_file).is_file())
}

fn desktop_entry_contents() -> String {
    format!(
        "[Desktop Entry]\n\
Type=Application\n\
Version=1.5\n\
Name=Connect Four\n\
Comment=Elegant Connect Four desktop game\n\
Exec={}\n\
Icon={ICON_NAME}\n\
Terminal=false\n\
Categories=Game;BoardGame;\n\
StartupWMClass={APP_ID}\n\
StartupNotify=true\n\
{ENTRY_MARKER}\n",
        exec_command()
    )
}

fn exec_command() -> String {
    if let Some(appimage) = env::var_os("APPIMAGE").filter(|value| !value.is_empty()) {
        return quote_exec_arg(&PathBuf::from(appimage).to_string_lossy());
    }

    if cfg!(debug_assertions) {
        let launch = repo_root().join("src").join("main.py");
        if launch.is_file() {
            return format!(
                "{} {} --mode gui",
                quote_exec_arg("python3"),
                quote_exec_arg(&launch.to_string_lossy())
            );
        }
    }

    match env::current_exe() {
        Ok(exe) => quote_exec_arg(&exe.to_string_lossy()),
        Err(_) => quote_exec_arg("connect-four-desktop"),
    }
}

fn repo_root() -> PathBuf {
    // CARGO_MANIFEST_DIR is `<repo>/desktop/src-tauri`.
    Path::new(env!("CARGO_MANIFEST_DIR"))
        .parent()
        .and_then(Path::parent)
        .unwrap_or_else(|| Path::new(env!("CARGO_MANIFEST_DIR")))
        .to_path_buf()
}

fn quote_exec_arg(value: &str) -> String {
    let escaped = value
        .replace('%', "%%")
        .replace('\\', "\\\\")
        .replace('"', "\\\"")
        .replace('`', "\\`")
        .replace('$', "\\$");
    format!("\"{escaped}\"")
}

fn write_file(path: &Path, contents: &[u8]) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)
            .map_err(|err| format!("could not create {}: {err}", parent.display()))?;
    }
    fs::write(path, contents).map_err(|err| format!("could not write {}: {err}", path.display()))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn wayland_identity_matches_packaged_and_local_desktop_entries() {
        let config: serde_json::Value =
            serde_json::from_str(include_str!("../tauri.conf.json")).unwrap();
        let linux_config: serde_json::Value =
            serde_json::from_str(include_str!("../tauri.linux.conf.json")).unwrap();
        let template = include_str!("../linux/connect-four.desktop.hbs");
        let local_entry = desktop_entry_contents();

        assert_eq!(config["identifier"].as_str(), Some(APP_ID));
        assert_eq!(config["app"]["enableGTKAppId"].as_bool(), Some(true));
        assert_eq!(linux_config["productName"].as_str(), Some(APP_ID));

        let startup_class = format!("StartupWMClass={APP_ID}");
        let icon = format!("Icon={ICON_NAME}");
        assert!(template.lines().any(|line| line == startup_class));
        assert!(local_entry.lines().any(|line| line == startup_class));
        assert!(local_entry.lines().any(|line| line == icon));
    }

    #[test]
    fn embedded_icons_match_their_hicolor_sizes() {
        for &(size, bytes) in ICONS {
            assert_eq!(&bytes[..8], b"\x89PNG\r\n\x1a\n");
            let width = u32::from_be_bytes(bytes[16..20].try_into().unwrap());
            let height = u32::from_be_bytes(bytes[20..24].try_into().unwrap());
            assert_eq!((width, height), (size, size));
        }
    }
}
