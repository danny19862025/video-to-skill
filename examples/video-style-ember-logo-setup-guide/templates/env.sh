# . ./env.sh : where the recording happens. Set APP and EXT for your product first.
export S="$PWD" D="$PWD/home" OUT="$PWD/out-files"
export HOME="$D" XDG_CONFIG_HOME="$D/.config" XDG_DATA_HOME="$D/.local/share" DOWNLOADFAST_HOME="$D/df"
export SLINT_BACKEND=winit-software SLINT_SCALE_FACTOR=2
unset WAYLAND_DISPLAY
mkdir -p "$D/df" "$OUT"; touch "$OUT/.video-test-folder"
# Connect the test browser to the app (replace with your product's own command, or delete these lines).
mkdir -p "$D/.config/google-chrome" "$D/chrome/NativeMessagingHosts"
"$APP" setup-browser
cp "$XDG_CONFIG_HOME"/google-chrome/NativeMessagingHosts/*.json "$D/chrome/NativeMessagingHosts/"
