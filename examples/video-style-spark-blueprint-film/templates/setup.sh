#!/bin/sh
# Downloads the open-licence fonts (OFL) and the Kokoro voice model (Apache 2.0, about 310 MB) next to the templates.
set -e
cd "$(dirname "$0")" && mkdir -p assets/fonts model voice
get() { [ -s "$1" ] || curl -sSfL --globoff -o "$1" "$2"; }
f=https://raw.githubusercontent.com/google/fonts/main/ofl
get assets/fonts/ArchivoBlack.ttf $f/archivoblack/ArchivoBlack-Regular.ttf
get assets/fonts/Archivo.ttf "$f/archivo/Archivo%5Bwdth,wght%5D.ttf"
get assets/fonts/PlexMono-Medium.ttf $f/ibmplexmono/IBMPlexMono-Medium.ttf
get assets/fonts/Newsreader.ttf "$f/newsreader/Newsreader%5Bopsz,wght%5D.ttf"
get assets/fonts/Newsreader-Italic.ttf "$f/newsreader/Newsreader-Italic%5Bopsz,wght%5D.ttf"
get assets/fonts/Caveat.ttf "$f/caveat/Caveat%5Bwght%5D.ttf"
k=https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main
get model/tokenizer.json $k/tokenizer.json
get model/am_michael.bin $k/voices/am_michael.bin
get model/model.onnx $k/onnx/model.onnx
