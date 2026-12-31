"""usage: python -I transcribe.py <work-dir>

Run with a Python that has mlx_whisper (video's setup leaves one at
~/.local/share/motion-clip/venv/bin/python). Writes <name>.txt beside every
<work-dir>/posts/*/<name>.wav, loading the model once, then deletes the wav.
Segments that read as music or noise are dropped, so an empty .txt means no speech.
"""
import glob
import os
import sys

if len(sys.argv) != 2 or not os.path.isdir(os.path.join(sys.argv[1], 'posts')):
    sys.exit('usage: python -I transcribe.py <work-dir> (with a posts/ folder in it)')
try:
    import mlx_whisper
except ImportError:
    sys.exit('mlx_whisper is not installed for this Python: use another transcriber (references/fetching.md)')

done = silent = failed = 0
for wav in sorted(glob.glob(os.path.join(glob.escape(sys.argv[1]), 'posts', '*', '*.wav'))):
    out = wav[:-4] + '.txt'
    if not os.path.exists(out):
        try:
            result = mlx_whisper.transcribe(wav, path_or_hf_repo='mlx-community/whisper-large-v3-turbo',
                                            condition_on_previous_text=False)
        except Exception as error:
            print('failed', wav, error, flush=True)
            failed += 1
            continue
        text = ' '.join(s['text'].strip() for s in result['segments']
                        if s['no_speech_prob'] < 0.5 and s['avg_logprob'] > -0.8)
        with open(out, 'w', encoding='utf-8') as handle:
            handle.write(text)
        done += 1
        silent += not text
    os.remove(wav)
print(f'transcribed {done}, no speech in {silent}, failed {failed}')
