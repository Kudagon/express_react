// .scripts/utils/helpers.js
import fs from 'fs';
import path from 'path';

export function fileExists(filePath) {
  return fs.existsSync(path.resolve(filePath));
}

export function copyFile(source, destination) {
  fs.copyFileSync(path.resolve(source), path.resolve(destination));
}

export function createDirectory(dirPath) {
  const resolvedPath = path.resolve(dirPath);
  if (!fs.existsSync(resolvedPath)) {
    fs.mkdirSync(resolvedPath, { recursive: true });
    return true; // Directory was created
  }
  return false; // Directory already exists
}

export function readFile(filePath) {
  return fs.readFileSync(path.resolve(filePath), 'utf8');
}

export function writeFile(filePath, content) {
  fs.writeFileSync(path.resolve(filePath), content, 'utf8');
}

export function readJSON(filePath) {
  try {
    const content = readFile(filePath);
    return JSON.parse(content);
  } catch (error) {
    throw new Error(`Failed to parse JSON from ${filePath}: ${error.message}`);
  }
}

export function writeJSON(filePath, data) {
  writeFile(filePath, JSON.stringify(data, null, 2));
}

export function getFileSize(filePath) {
  try {
    const stats = fs.statSync(path.resolve(filePath));
    return stats.size;
  } catch (error) {
    return 0;
  }
}

export function isDirectory(filePath) {
  try {
    const stats = fs.statSync(path.resolve(filePath));
    return stats.isDirectory();
  } catch (error) {
    return false;
  }
}

export function listFiles(directoryPath, extension = null) {
  try {
    const files = fs.readdirSync(path.resolve(directoryPath));
    if (extension) {
      return files.filter(file => file.endsWith(extension));
    }
    return files;
  } catch (error) {
    return [];
  }
}