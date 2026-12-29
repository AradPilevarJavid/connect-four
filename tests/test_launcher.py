import io
import os
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
if str(SRC) not in sys.path:
    sys.path.insert(0, str(SRC))

import main as launcher


def desktop_binary_name():
    return "connect-four-desktop.exe" if os.name == "nt" else "connect-four-desktop"


def make_file(path):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("", encoding="utf-8")
    return path


class LauncherTestBase(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.tmp_path = Path(tmp.name)
        self.desktop = self.tmp_path / "desktop"
        self.desktop.mkdir()

        desktop_patch = mock.patch.object(launcher, "DESKTOP_DIR", self.desktop)
        desktop_patch.start()
        self.addCleanup(desktop_patch.stop)

        env_patch = mock.patch.dict(os.environ, {}, clear=False)
        env_patch.start()
        self.addCleanup(env_patch.stop)
        os.environ.pop("CONNECT_FOUR_TAURI_BIN", None)

        self.release_dir = self.desktop / "src-tauri" / "target" / "release"
        self.debug_dir = self.desktop / "src-tauri" / "target" / "debug"
        self.node_modules = self.desktop / "node_modules"
        self.node_modules.mkdir()

    def add_release_binary(self):
        return make_file(self.release_dir / desktop_binary_name())

    def add_debug_binary(self):
        return make_file(self.debug_dir / desktop_binary_name())


class FindTauriBinaryTests(LauncherTestBase):
    def test_debug_binary_is_ignored(self):
        self.add_debug_binary()
        self.assertIsNone(launcher.find_tauri_binary())

    def test_release_binary_is_detected(self):
        release_binary = self.add_release_binary()
        self.assertEqual(launcher.find_tauri_binary(), release_binary)

    def test_release_binary_takes_precedence_over_debug_binary(self):
        self.add_debug_binary()
        release_binary = self.add_release_binary()
        self.assertEqual(launcher.find_tauri_binary(), release_binary)

    def test_macos_bundle_binary_is_detected(self):
        bundle_binary = make_file(
            self.release_dir
            / "bundle"
            / "macos"
            / "Connect Four.app"
            / "Contents"
            / "MacOS"
            / "Connect Four"
        )
        self.assertEqual(launcher.find_tauri_binary(), bundle_binary)

    def test_environment_override_takes_precedence(self):
        override = make_file(self.tmp_path / "custom" / "standalone-binary")
        self.add_release_binary()
        with mock.patch.dict(os.environ, {"CONNECT_FOUR_TAURI_BIN": str(override)}):
            self.assertEqual(launcher.find_tauri_binary(), override)

    def test_invalid_override_warns_and_falls_back(self):
        release_binary = self.add_release_binary()
        missing = self.tmp_path / "missing-binary"
        stderr = io.StringIO()
        with mock.patch.dict(os.environ, {"CONNECT_FOUR_TAURI_BIN": str(missing)}):
            with redirect_stderr(stderr):
                detected = launcher.find_tauri_binary()
        self.assertEqual(detected, release_binary)
        self.assertIn("CONNECT_FOUR_TAURI_BIN", stderr.getvalue())


class RunGuiTests(LauncherTestBase):
    def assert_run_gui_exits(self, expected_code):
        with self.assertRaises(SystemExit) as context:
            launcher.run_gui()
        self.assertEqual(context.exception.code, expected_code)

    def test_release_binary_launches_directly(self):
        release_binary = self.add_release_binary()
        stdout = io.StringIO()
        with mock.patch.object(launcher.subprocess, "call", return_value=0) as call:
            with redirect_stdout(stdout):
                self.assert_run_gui_exits(0)
        call.assert_called_once_with([str(release_binary)])
        self.assertIn(str(release_binary), stdout.getvalue())

    def test_dev_runner_starts_vite_and_tauri_without_release_binary(self):
        stdout = io.StringIO()
        with mock.patch.object(launcher.shutil, "which", return_value="/fake/npm"):
            with mock.patch.object(launcher.subprocess, "call", return_value=0) as call:
                with redirect_stdout(stdout):
                    self.assert_run_gui_exits(0)
        call.assert_called_once_with(
            ["/fake/npm", "run", "tauri", "dev"],
            cwd=str(self.desktop),
        )
        self.assertIn("npm run tauri dev", stdout.getvalue())

    def test_consecutive_launches_ignore_cached_debug_binary(self):
        debug_binary = self.add_debug_binary()
        with mock.patch.object(launcher.shutil, "which", return_value="/fake/npm"):
            with mock.patch.object(launcher.subprocess, "call", return_value=0) as call:
                for _ in range(2):
                    with redirect_stdout(io.StringIO()):
                        self.assert_run_gui_exits(0)
        self.assertEqual(call.call_count, 2)
        for launch in call.call_args_list:
            self.assertEqual(
                launch,
                mock.call(
                    ["/fake/npm", "run", "tauri", "dev"],
                    cwd=str(self.desktop),
                ),
            )
        self.assertNotIn(str(debug_binary), str(call.call_args_list))

    def test_environment_override_launches_without_dev_server(self):
        override = make_file(self.tmp_path / "custom" / "standalone-binary")
        with mock.patch.dict(os.environ, {"CONNECT_FOUR_TAURI_BIN": str(override)}):
            with mock.patch.object(launcher.subprocess, "call", return_value=0) as call:
                with redirect_stdout(io.StringIO()):
                    self.assert_run_gui_exits(0)
        call.assert_called_once_with([str(override)])

    def test_missing_node_modules_prints_install_guidance(self):
        self.node_modules.rmdir()
        stderr = io.StringIO()
        with redirect_stderr(stderr):
            self.assert_run_gui_exits(1)
        self.assertIn("make install", stderr.getvalue())
        self.assertIn("npm install", stderr.getvalue())

    def test_missing_npm_prints_actionable_error(self):
        with mock.patch.object(launcher.shutil, "which", return_value=None):
            stderr = io.StringIO()
            with redirect_stderr(stderr):
                self.assert_run_gui_exits(1)
        self.assertIn("npm was not found", stderr.getvalue())


if __name__ == "__main__":
    unittest.main()
