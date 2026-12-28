# Sound: details

## Cue sheet (one line per event)
```
time | event        | sound          | level
1.4  | whip to close | whoosh 0.6 s   | -14 dB
4.0  | reveal        | sub hit 1.4 s  | -8 dB
3.8  | into reveal   | riser 2.2 s    | -17 dB
6.2  | label pops    | click / pluck  | -17 dB
```

## Mix (ffmpeg)
Duck the music under the voice, then normalise:

```
ffmpeg -i voice.wav -i music.wav -i sfx.wav -filter_complex "[0]loudnorm=I=-16:TP=-2,apad=whole_dur=DUR,asplit[v][k];[1]volume=-7.5dB[m];[m][k]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=300[bed];[2]volume=-11dB[fx];[v][bed][fx]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5" mix.wav
```

- Target the music bed about 9 dB under the voice (the range is 6–11). Check it by comparing RMS during speech with RMS during pauses.
- Use a silence beat for drama: automate the music to −40 dB for 0.5–1 s before the key line, then bring it back on a hit.
- Generate original SFX with `scripts/sfx_synth.py`, or use CC0 packs (for example Kenney). Never rip sounds from other videos.
- With no narration, the music carries the edit: cut camera moves on the downbeats.
