#!/usr/bin/env python3
"""Generate a timed Russian narration WAV and synchronized SRT."""

import json
import subprocess
import tempfile
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SAMPLE_RATE = 48000


def srt_time(seconds):
    milliseconds = round(seconds * 1000)
    whole, milliseconds = divmod(milliseconds, 1000)
    minutes, seconds = divmod(whole, 60)
    hours, minutes = divmod(minutes, 60)
    return f"{hours:02}:{minutes:02}:{seconds:02},{milliseconds:03}"


def synthesize(cue, index, temporary):
    clip = temporary / f"{index:02}.aiff"
    for speed in [145, 157, 170, 182]:
        subprocess.run(["/usr/bin/say", "-v", "Milena", "-r", str(speed), "-o", str(clip), cue["text"]], check=True)
        pcm = subprocess.check_output([
            "ffmpeg", "-v", "error", "-i", str(clip), "-f", "s16le", "-ac", "1",
            "-ar", str(SAMPLE_RATE), "pipe:1",
        ])
        duration = len(pcm) / (2 * SAMPLE_RATE)
        if 0 < duration <= cue["end"] - cue["start"]:
            return pcm, duration
    raise ValueError(f'Speech for cue {index} does not fit: {duration:.2f} seconds.')


def main():
    episode = json.loads((ROOT / "episode.json").read_text())
    track = bytearray(round(2 * SAMPLE_RATE * episode["duration"]))
    subtitles = []

    with tempfile.TemporaryDirectory(prefix="lecture-voice-") as directory:
        for index, cue in enumerate(episode["cues"], start=1):
            pcm, duration = synthesize(cue, index, Path(directory))
            offset = round(cue["start"] * SAMPLE_RATE) * 2
            track[offset:offset + len(pcm)] = pcm
            subtitle_end = min(cue["end"], cue["start"] + duration + 0.28)
            subtitles.append(f'{index}\n{srt_time(cue["start"])} --> {srt_time(subtitle_end)}\n{cue["text"]}')
            print(f"Cue {index:02}: {duration:.2f} seconds")

    with wave.open(str(ROOT / "narration.wav"), "wb") as track_file:
        track_file.setparams((1, 2, SAMPLE_RATE, 0, "NONE", "not compressed"))
        track_file.writeframes(track)
    (ROOT / "filter-or-sort.srt").write_text("\n\n".join(subtitles) + "\n")


if __name__ == "__main__":
    main()
