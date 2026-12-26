/**
 * Unified Command Loader & Prefix/Slash Sync Engine
 * Fixes legacy `pCommands` reload path bug and exposes sync parity diagnostics.
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */

const fs = require('fs');
const path = require('path');
const { printLoading, printSuccess, printInfo, printWarn: printWarning, printError } = require('./consoleLogger');

function getAllJsFiles(dir, skipSubcommandsDirs = false) {
    const files = [];
    if (!fs.existsSync(dir)) return files;

    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            if (skipSubcommandsDirs && entry.name === 'subcommands') continue;
            if (entry.name === 'music') continue;
            files.push(...getAllJsFiles(fullPath, skipSubcommandsDirs));
        } else if (entry.isFile() && entry.name.endsWith('.js')) {
            files.push(fullPath);
        }
    }
    return files;
}

function loadSlashCommands(client, commandsPath) {
    printLoading('Slash command modules');
    const files = getAllJsFiles(commandsPath, true);
    let loaded = 0;
    const errors = [];

    for (const filePath of files) {
        try {
            const command = require(filePath);
            if ('data' in command && 'execute' in command) {
                client.commands.set(command.data.name, command);
                loaded++;
            }
        } catch (error) {
            errors.push(`${path.relative(commandsPath, filePath)}: ${error.message}`);
        }
    }

    printSuccess(`Slash command modules loaded (${loaded} commands)`);
    if (errors.length > 0) {
        printWarning(`Failed to load ${errors.length} slash command files`);
        errors.forEach((err) => printError(err));
    }
    return { loaded, errors };
}

function loadPrefixCommands(client, pCommandsPath) {
    printLoading('Prefix command modules');
    const files = getAllJsFiles(pCommandsPath, false);
    let loaded = 0;
    let skipped = 0;
    const errors = [];

    for (const filePath of files) {
        const relativePath = path.relative(pCommandsPath, filePath);
        const pathParts = relativePath.split(path.sep);

        if (pathParts.length > 2) continue;
        if (pathParts.length === 2) {
            const [dirName, fileName] = pathParts;
            const fileNameWithoutExt = fileName.replace('.js', '');
            const mainCommandPath = path.join(pCommandsPath, dirName, `${dirName}.js`);
            if (fs.existsSync(mainCommandPath) && fileNameWithoutExt !== dirName) continue;
        }

        try {
            const command = require(filePath);
            if ('name' in command && 'execute' in command) {
                client.prefixCommands.set(command.name, command);
                if (Array.isArray(command.aliases)) {
                    command.aliases.forEach((alias) => client.prefixCommands.set(alias, command));
                }
                loaded++;
            } else {
                skipped++;
            }
        } catch (error) {
            errors.push(`${relativePath}: ${error.message}`);
        }
    }

    printSuccess(`Prefix command modules loaded (${loaded} commands)`);
    if (skipped > 0) printInfo(`Skipped ${skipped} prefix files (missing name or execute)`);
    if (errors.length > 0) {
        printWarning(`Failed to load ${errors.length} prefix command files`);
        errors.forEach((err) => printError(err));
    }
    return { loaded, skipped, errors };
}

function loadHybridCommands(client, hybridPath) {
    printLoading('Hybrid command modules (100% slash + prefix sync)');
    if (!fs.existsSync(hybridPath)) {
        printInfo('No hybrid directory found, skipping hybrid command loading');
        return { loaded: 0, errors: [] };
    }

    const dirs = fs.readdirSync(hybridPath, { withFileTypes: true }).filter((e) => e.isDirectory());
    let loaded = 0;
    const errors = [];

    for (const dir of dirs) {
        const commandPath = path.join(hybridPath, dir.name, `${dir.name}.js`);
        if (!fs.existsSync(commandPath)) continue;

        try {
            const command = require(commandPath);
            const hasSlash = 'data' in command && 'execute' in command;
            const hasPrefix = 'name' in command && 'execute' in command;

            if (hasSlash) {
                client.commands.set(command.data.name, command);
                loaded++;
            }
            if (hasPrefix) {
                client.prefixCommands.set(command.name, command);
                if (Array.isArray(command.aliases)) {
                    command.aliases.forEach((alias) => client.prefixCommands.set(alias, command));
                }
            }
        } catch (error) {
            errors.push(`${dir.name}/${dir.name}.js: ${error.message}`);
        }
    }

    printSuccess(`Hybrid command modules loaded (${loaded} synced commands)`);
    if (errors.length > 0) {
        printWarning(`Failed to load ${errors.length} hybrid command files`);
        errors.forEach((err) => printError(err));
    }
    return { loaded, errors };
}

function getCommandSyncReport(client) {
    const slashNames = new Set(client.commands.keys());
    const prefixNames = new Set(client.prefixCommands.keys());
    const synced = [...slashNames].filter((name) => prefixNames.has(name));
    const slashOnly = [...slashNames].filter((name) => !prefixNames.has(name));
    return {
        totalSlash: slashNames.size,
        totalPrefixEntries: prefixNames.size,
        syncedCount: synced.length,
        slashOnlyCount: slashOnly.length,
        synced,
        slashOnly,
    };
}

function clearCommandCache(basePath) {
    const slashDir = `${basePath}${path.sep}commands${path.sep}`;
    const hybridDir = `${basePath}${path.sep}hybrid${path.sep}`;
    Object.keys(require.cache).forEach((key) => {
        if (key.includes(slashDir) || key.includes(hybridDir)) {
            delete require.cache[key];
        }
    });
}

function reloadAllCommands(client, basePath) {
    client.commands.clear();
    client.prefixCommands.clear();
    clearCommandCache(basePath);

    const slashResult = loadSlashCommands(client, path.join(basePath, 'commands', 'slash'));
    const prefixResult = loadPrefixCommands(client, path.join(basePath, 'commands', 'prefix'));
    const hybridResult = loadHybridCommands(client, path.join(basePath, 'hybrid'));
    const sync = getCommandSyncReport(client);

    return {
        success: true,
        message: `Reloaded ${slashResult.loaded} slash, ${prefixResult.loaded} prefix, and ${hybridResult.loaded} hybrid commands (${sync.syncedCount} synced)`,
        slash: slashResult,
        prefix: prefixResult,
        hybrid: hybridResult,
        sync,
    };
}

module.exports = {
    getAllJsFiles,
    loadSlashCommands,
    loadPrefixCommands,
    loadHybridCommands,
    getCommandSyncReport,
    clearCommandCache,
    reloadAllCommands,
    printLoading,
    printSuccess,
    printInfo,
    printWarning,
};