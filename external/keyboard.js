// Canopy Keyboard FFI -- Platform detection for keyboard shortcut management
//
// Imported in Keyboard module via:
//   foreign import javascript "external/keyboard.js" as KeyboardFFI


/**
 * Detect the user's operating system platform.
 *
 * Uses the modern navigator.userAgentData.platform API when available,
 * falling back to the deprecated navigator.platform. Returns a string
 * identifier: "macos", "windows", "linux", or "other".
 *
 * The detection is used to resolve PrimaryModifier to the correct
 * platform-specific modifier key (Cmd on macOS, Ctrl elsewhere).
 *
 * @canopy-type () -> String
 * @name detectPlatform
 */
function detectPlatform(_v)
{
    if (typeof navigator === 'undefined')
    {
        return 'other';
    }

    var platform = '';

    if (navigator.userAgentData && navigator.userAgentData.platform)
    {
        platform = navigator.userAgentData.platform.toLowerCase();
    }
    else if (navigator.platform)
    {
        platform = navigator.platform.toLowerCase();
    }

    if (platform.indexOf('mac') !== -1)
    {
        return 'macos';
    }

    if (platform.indexOf('win') !== -1)
    {
        return 'windows';
    }

    if (platform.indexOf('linux') !== -1)
    {
        return 'linux';
    }

    return 'other';
}
