---
name: Max
summary: A macOS menu bar app that turns the Dock into a full-width bar, like the Windows taskbar, by drawing over Apple's Dock.
description: A macOS menu bar app that turns the Dock into a full-width bar by drawing over Apple's Dock, which keeps handling every click, menu, and drag underneath.
title: Max - A Full-Width Dock for macOS
date: 2026-10-01
published: 2026-03-03
updated: 2026-12-16
tag: Apps
badge: ''
page: markdown
cover: /images/projects/max/max_hero.webp
intro: |-
  A macOS menu bar app that turns the Dock into one bar across the full width of the screen, like the Windows taskbar. It covers Apple's floating Dock and redraws its icons edge to edge, while the real Dock keeps doing all the work underneath. Its settings cover the Dock's size and look, which display it stays on, how it's arranged, and even the corners of every window.

  [View on GitHub →](https://github.com/jasonschulke/max)
hero: /images/projects/max/max_hero.webp
heroAlt: A MacBook with Max's full-width bar across the bottom of the screen
icon: /images/projects/max/max_icon.webp
embed: ''
accent: indigo
---

## Why I Built This

The macOS Dock floats as a rounded pill in the middle of the bottom edge. I wanted the Windows taskbar instead: one bar that runs the full width of the screen. macOS has no setting for that, and changing how the Dock itself looks means turning off System Integrity Protection, which I wasn't willing to do on a machine I use every day.

The first version of Max drew a blurred strip behind the Dock. It got close, but the Dock's own pill always sat on top of it. In November 2026 I rewrote Max from scratch for macOS 26 and Liquid Glass, and kept going until the pill was gone.

## How It Works

Max lays a solid bar over the Dock's strip of the screen, one window level above the Dock, and draws the Dock's icons on it exactly where the Dock draws them: same size, same spacing, with the running indicators and notification badges. The bar ignores the mouse, so every click, right-click menu, hover label, folder stack, and drag still goes to the real Dock underneath.

To know where each icon goes, Max reads the Dock through the Accessibility API, the same interface screen readers use. The Dock reports every item's position, size, app, running state, and badge. Max reads it again whenever an app launches or quits, the Dock's settings change, or a display is connected, a few more times while the Dock's layout animation settles, and every two seconds to catch new badges. It only reads; it never clicks or types for you.

The real Dock stays on screen on purpose. As long as it's there, macOS keeps the bottom strip free, so maximized and tiled windows stop above the bar instead of sliding under it. When you drag an icon to reorder it, or drag files onto the Dock, the bar fades out so you can see the Dock's own drag feedback, then comes back when you let go.

So rearranging happens right in the Dock: drag icons to reorder them, off the Dock to remove them, or onto it to add them. What the Dock can't do, Max adds: saving arrangements as profiles, adding spacers, and restoring your original Dock from a backup.

## Settings

Settings is a 4:3 window with a dock of its own along the bottom: a tile for each section, in the icon's lavenders, with a dot under the open one. The Dock section sizes things three ways: *Dock size* resizes Apple's Dock itself, so windows still stop above it; *Icon size* scales the icons Max draws without changing their spacing; and *Extra height* makes the bar taller than the Dock while keeping the icons centered. It also brings back details a cover would otherwise hide: icons hop while their app launches, Calendar shows today's date, and the Trash looks full when it is. Running dots and badges can each be switched off, and the Dock can be kept on one display.

![The Dock section of Max's Settings, with the section dock along the bottom of the window](/images/projects/max/max_settings_dock.webp "The Dock section, and the dock that switches between sections.")

A bar that never moves can leave a faint ghost on an LCD, which I started to see on my own monitor. So the Dock section also has Screen Care: Max shifts its icons by a pixel every few minutes, too little to notice, and can dim the bar while you're away.

Appearance picks the bar's material (Liquid Glass, Clear Glass, Blur, or Solid), its color, and its corners, with a small live preview at the top. Settings itself follows the app icon, in light or dark.

![The Appearance section in dark mode, with a preview of the bar and the material options](/images/projects/max/max_settings_appearance.webp "Appearance, in dark mode.")

Profiles saves the Dock's arrangement under a name, like one for work and one for home, to switch between here or from the menu bar. It also adds spacers and restores the original Dock.

![The Profiles section in dark mode, with two saved profiles, spacer buttons, and the backup](/images/projects/max/max_settings_profiles.webp "Profiles, in dark mode.")

Windows sets the corner radius of every app's windows, down to square, with exceptions for apps that should keep their own.

![The Windows section with square window corners and two per-app exceptions](/images/projects/max/max_settings_windows.webp "Window corners, with per-app exceptions.")

## Key Features

| Feature | Description |
| --- | --- |
| Full-Width Dock | Covers Apple's floating Dock with an edge-to-edge bar and redraws its icons, running indicators, and badges in place. |
| Native Behavior | Clicks, menus, labels, folder stacks, and drags all go to the real Dock underneath. |
| Follows the Dock | Updates when apps launch or quit, items move, the Dock's settings change, or the Dock restarts. |
| Live Details | Launch bounces, today's date on Calendar, and a full Trash, plus running dots and badges that can each be turned off. |
| Size | Resize the Dock itself, scale the icons Max draws, or make the bar taller with the icons kept centered. |
| Dock Profiles | Save the Dock's arrangement and switch between profiles from Settings or the menu bar, add spacers, and restore the original Dock. |
| Screen Care | Shifts the icons by a pixel every few minutes and can dim the bar when you're idle, so a bar that never moves doesn't leave a ghost. |
| Appearance | Liquid Glass, Clear Glass, Blur, or Solid, with a flat or fading color, opacity, and corner radius, and a live preview. |
| Window Corners | Sets the corner radius of every app's windows, down to square, with per-app exceptions, and relaunches open apps to apply it. |
| Multi-Display | The bar follows the Dock between displays, and the Dock can be kept on one of them. |
| Auto-Hide | Slides in and out with an auto-hiding Dock, using the Dock's own reveal delay. |
| Menu Bar App | ⌃⌥⌘M toggles the bar from anywhere, and Max can launch at login. |

## How It Got Here

Getting rid of the pill took several tries. The rewrite started where the first version left off: a Liquid Glass strip one level below the Dock, sized to the strip macOS reserves for it. It looked right everywhere except the middle, where the Dock's glass pill still sat on top.

Next I tried coloring the bar so the pill would disappear into it. A calibration script measured the pill against different bar colors, and showed it couldn't work: the Dock's glass is shaded from top to bottom and has bright one-point edge highlights, so no single color hides it. Turning on Reduce Transparency made the pill more obvious, not less.

Then Max drew its own Dock above Apple's, with its own clicks, menus, drag-to-reorder, and file drops. It looked great until you hovered an icon. Apple's Dock tracks the pointer even with something on top of it, so every app showed two name labels. Hiding the Dock entirely would have fixed that, but macOS stops reserving space for a hidden Dock, and windows would run under the bar.

The version that stuck flips the relationship. Apple's Dock does everything, and Max only paints over it, using the Dock's own description of where each icon is.

I also wanted square window corners, since the little wedges of wallpaper between tiled windows bother me. macOS has no setting for it, and each app draws its own corners, so at first it looked like the only real fix meant disabling System Integrity Protection and injecting code into every app. A prototype that painted over the corners with a flat color looked rough against both light and dark windows, so I dropped it.

Then a search turned up an AI-generated answer pointing at a hidden AppKit preference, `NSConvolutionOverride1`. It looked made up, but the name turned out to be in macOS, right next to the code that sets a window's corner radius. Testing it showed AppKit reads it as the radius for every window: any positive value works, zero is ignored, and 0.01 is square. Apps pick it up when they relaunch, with no System Integrity Protection changes or code injection. Max now has a setting for it, with exceptions for apps that should keep their rounded corners.

Covering the Dock also covered what makes it feel alive, so the latest round brought that back: the launch bounce, Calendar's date, and the full Trash. The app got a new icon too, picked from thirty drawn variations: a dark desktop with two square-cornered windows tiled flush above a full-width bar, its app tiles in the desktop's own violets.

## Architecture

Max is a Swift 6 app built around one observable settings store. An overlay controller watches the settings, the Dock's geometry, and the Dock's items through Swift's Observation framework, and applies each change to a single borderless window.

```
Settings + Dock geometry + Dock items (Accessibility) →
Overlay controller → bar window (material + Dock icons)
```

- The Dock's strip comes from the gap between a display's frame and its visible frame, which also tells Max which display the Dock is on
- Dock items are read from the Dock's Accessibility tree, one request per item, and redrawn only when something changes
- Keeping the Dock on one display uses an event tap that stops the pointer just short of the other displays' Dock edges, where pushing would move the Dock
- Profiles are saved copies of `persistent-apps` and `persistent-others` in `com.apple.dock`, written back with the Dock's own entries intact
- The geometry and Dock parsing are pure functions with their own tests, and the whole app builds and tests with just the Command Line Tools, no Xcode required

## Tech Stack

- Swift 6
- AppKit
- SwiftUI
- Observation
- Accessibility API
- Core Graphics event taps
- Liquid Glass
- ServiceManagement

## Recommended Setup

- **Draw over the Dock:** On
- **Keep the Dock on:** Your main display
- **Dock auto-hide:** Off, so windows stay above the bar
- **Bar color:** Tint at 100%
- **Tiled windows have margins:** Off
- **Window corners:** Square

> Max needs macOS 26 or later, and Accessibility access to draw over the Dock. Without it, the bar sits behind the Dock instead. The full Trash icon also needs Full Disk Access. Minimized-window thumbnails and apps' own live Dock tiles stay hidden under the bar.

## Links

[View on GitHub](https://github.com/jasonschulke/max)
