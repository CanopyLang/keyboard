# canopy/keyboard

Declarative keyboard shortcut management for Canopy applications.

## Features

- **Type-safe shortcuts**: Define shortcuts as data, not strings
- **Platform-aware modifiers**: `PrimaryModifier` resolves to Cmd on macOS, Ctrl on Windows/Linux
- **Key sequences (chords)**: Support multi-key shortcuts like `g then i`
- **Conflict detection**: Find overlapping shortcuts at compile time
- **Help overlay generation**: Automatically generate shortcut documentation
- **Scoped shortcuts**: Global vs component-level shortcut management
- **Input element handling**: Prevent shortcuts from firing in text inputs

## Installation

```
canopy install canopy/keyboard
```

## Quick Start

```canopy
import Keyboard
import Keyboard.Key exposing (Key(..), Modifier(..), combo, comboWith, key)
import Keyboard.Shortcut exposing (Shortcut(..), bindSimple, single)


-- Define shortcuts
saveBinding =
    bindSimple
        (single (comboWith [ PrimaryModifier ] (key 's')))
        Save
        "Save document"
        "File"


-- Initialize keyboard in your model
init _ =
    let
        ( keyboardModel, keyboardCmd ) =
            Keyboard.init
    in
    ( { keyboard = keyboardModel |> Keyboard.withBindings [ saveBinding ]
      , ...
      }
    , Cmd.map KeyboardMsg keyboardCmd
    )


-- Subscribe to keyboard events
subscriptions model =
    Keyboard.subscriptions model.keyboard
        |> Sub.map KeyboardMsg


-- Handle keyboard messages
update msg model =
    case msg of
        KeyboardMsg keyMsg ->
            let
                ( newKeyboard, maybeAction ) =
                    Keyboard.update keyMsg model.keyboard
            in
            case maybeAction of
                Just action ->
                    update action { model | keyboard = newKeyboard }

                Nothing ->
                    ( { model | keyboard = newKeyboard }, Cmd.none )

        Save ->
            ...
```

## Modules

### Keyboard.Key

Key and modifier types with platform-aware display:

```canopy
-- Create keys
key 's'                          -- Character 'S'
combo (key 's')                  -- { key = Character 'S', modifiers = [] }
comboWith [ PrimaryModifier ] (key 's')  -- Cmd+S on Mac, Ctrl+S on Windows

-- Display
displayCombo MacOS (comboWith [ PrimaryModifier ] (key 's'))  -- "Cmd+S"

-- Parse
parseCombo "ctrl+shift+k"  -- Ok { key = Character 'K', modifiers = [ Control, Shift ] }
```

### Keyboard.Shortcut

Shortcut definitions and combinators:

```canopy
-- Single key shortcut
single (comboWith [ PrimaryModifier ] (key 's'))

-- Key sequence (chord)
chord [ combo (key 'g'), combo (key 'i') ]

-- Bind to a message
bind
    { shortcut = single (comboWith [ PrimaryModifier ] (key 's'))
    , action = Save
    , description = "Save document"
    , category = "File"
    }

-- Conflict detection
detectConflicts MacOS [ saveBinding, duplicateBinding ]

-- Help overlay data
helpEntries MacOS [ saveBinding, openBinding ]
```

### Keyboard

TEA integration with the keyboard system:

```canopy
-- Initialize
Keyboard.init                    -- with platform auto-detection
Keyboard.initWith MacOS          -- with known platform

-- Configure
model |> withBindings [ ... ]
model |> setScope (Scoped "editor")
model |> setChordTimeout 2000

-- Query
Keyboard.platform model          -- MacOS
Keyboard.isInChord model         -- True/False
Keyboard.chordTimeout model      -- 1500

-- Prevent shortcuts in text inputs
Html.input [ Keyboard.trapKeyboard NoOp ] []
```

## Platform Detection

The package detects the user's platform automatically using `navigator.userAgentData.platform` (modern browsers) with fallback to `navigator.platform`. The detected platform determines how `PrimaryModifier` resolves:

| Platform | PrimaryModifier | Display |
|----------|----------------|---------|
| macOS    | Meta           | Cmd     |
| Windows  | Control        | Ctrl    |
| Linux    | Control        | Ctrl    |
| Other    | Control        | Ctrl    |

## Key Sequences (Chords)

Chords are multi-key shortcuts where keys are pressed in sequence:

```canopy
-- "g then i" to go to inbox
chord [ combo (key 'g'), combo (key 'i') ]

-- "Ctrl+K then C" to comment
chord [ comboWith [ PrimaryModifier ] (key 'k'), combo (key 'c') ]
```

When a chord's first key is pressed, the system enters chord mode and waits for the next key. The default timeout is 1500ms (configurable via `setChordTimeout`).

## License

BSD-3-Clause
