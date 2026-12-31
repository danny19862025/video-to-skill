"""Narration. Each scene: name, seconds before the first line, seconds after the last, [(id, gap before, text)]."""
SCENES = [
    ("corner", .9, .5, [("a1", 0, "Your computer already has a clock."), ("a2", .25, "It's tiny. It sits in a corner. And it looks like everyone else's.")]),
    ("title", .7, 1.0, [("b1", 0, "This is Still."), ("b2", .5, "A free desktop clock for Windows, Linux and Mac.")]),
    ("dictionary", .8, .7, [("c1", 0, "Still. Adjective. Quiet, calm, not moving."), ("c2", .35, "No border, no clutter. Just the time, right on your desktop.")]),
    ("prompt", .8, 1.6, [("d1", 0, "Say you could just ask for the clock you want."), ("d2", .5, "A big flip clock, amber weekday, no account, no tracking, right on my desktop."), ("d3", .6, "That is Still, the moment you install it.")]),
    ("presets", .7, .7, [("e1", 0, "And Flip is only the first of sixteen presets."), ("e2", .4, "Neon. Terminal. Poster. Signature. Arc. Split."), ("e3", .4, "Pick one, then change anything. Font, colour, size, glow.")]),
    ("code", .8, .9, [("f1", 0, "Every look is just a few settings."), ("f2", .5, "Switch the preset, and the clock changes."), ("f3", .7, "Pick an accent colour."), ("f4", .8, "Add a calendar."), ("f5", .9, "Add the weather."), ("f6", .9, "You do it all with clicks, and watch it in a live preview.")]),
    ("slam", .6, 1.5, [("g1", 0, "Because this is your desktop."), ("g2", .45, "Make it yours.")]),
    ("cta", .12, 0, [("m1", 0, "Like, subscribe, and star it!")]),
    ("paper", .8, 1.0, [("h1", 0, "The old way to get a nice desktop clock?"), ("h2", .4, "Install a widget engine. Hunt for a skin. Edit the config by hand."), ("h3", .8, "The new way? Download Still. Pick a preset. Drag it where you want.")]),
    ("memory", .8, 1.0, [("i1", 0, "It's light, too."), ("i2", .3, "Version 4 rebuilt the Linux app in Rust."), ("i3", .4, "Memory went from about 165 megabytes, down to about 12.")]),
    ("offline", .8, 1.0, [("j1", 0, "There's no account, and no telemetry."), ("j2", .35, "It only goes online when you check for updates, or turn on the weather."), ("j3", .7, "One honest note. The direct downloads are unsigned, so a Mac needs one extra command.")]),
    ("links", .8, 1.8, [("k1", 0, "Here's where to get it."), ("k2", .35, "The website. GitHub. The Microsoft Store. Homebrew. And direct downloads for every system."), ("k3", .5, "Every link is in the description, too.")]),
    ("end", .9, 5.0, [("l1", 0, "Still. Free, open source, and made by Danny Rudd."), ("l2", .5, "Your time, your way.")]),
]
FIXED = {"cta": 2.0}
