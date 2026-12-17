import { execFileSync } from 'node:child_process';
import { chmodSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, sep } from 'node:path';

const NAME = 'EZ Teleprompter';

// The paths arrive as environment variables, so special characters in them need no escaping.
const WINDOWS_SCRIPT = `
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$file = Join-Path ([Environment]::GetFolderPath('Desktop')) "$env:EZTP_NAME.lnk"
$shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut($file)
$shortcut.TargetPath = $env:EZTP_ELECTRON
$shortcut.Arguments = '"' + $env:EZTP_ROOT + '"'
$shortcut.Save()
$file
`;

/** npx runs packages from a cache that npm may clear, which would break a shortcut. */
export function isNpxInstall(packageRoot: string): boolean {
  return packageRoot.split(sep).includes('_npx');
}

/** Creates or replaces the desktop shortcut and returns its path. */
export function createShortcut(packageRoot: string, electronPath: string): string {
  return process.platform === 'darwin' ? createMacShortcut() : createWindowsShortcut(packageRoot, electronPath);
}

function createWindowsShortcut(packageRoot: string, electronPath: string): string {
  const env = { ...process.env, EZTP_NAME: NAME, EZTP_ROOT: packageRoot, EZTP_ELECTRON: electronPath };
  const args = ['-NoProfile', '-NonInteractive', '-Command', WINDOWS_SCRIPT];
  return execFileSync('powershell.exe', args, { env, encoding: 'utf8' }).trim();
}

function createMacShortcut(): string {
  const file = join(homedir(), 'Desktop', `${NAME}.command`);
  writeFileSync(file, '#!/bin/zsh -il\neztp\n'); // a login shell, so it finds node and eztp like Terminal does
  chmodSync(file, 0o755);
  return file;
}
