import wave
import math
import struct
import random

def generate_tone(frequency, duration, sample_rate=44100, volume=0.2): # Lower volume for "light" feel
    n_samples = int(sample_rate * duration)
    data = []
    for i in range(n_samples):
        # Triangle wave for softer, lighter 8-bit sound (less harsh than square)
        t = float(i) / sample_rate
        period = 1.0 / frequency
        phase = (t % period) / period
        value = 4.0 * abs(phase - 0.5) - 1.0
        
        # Apply envelope
        envelope = 1.0
        if i < 500: envelope = i / 500.0
        if i > n_samples - 500: envelope = (n_samples - i) / 500.0
        
        sample = int(value * 32767.0 * volume * envelope)
        data.append(struct.pack('<h', sample))
    return b''.join(data)

def generate_light_music(filename):
    sample_rate = 44100
    bpm = 130  # Upbeat but relaxed
    beat_duration = 60.0 / bpm
    
    # C Major scale
    notes = {
        'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
        'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00, 'B5': 987.77,
        'C6': 1046.50
    }
    
    # Cheerful, simple melody
    melody = [
        ('C5', 0.5), ('E5', 0.5), ('G5', 0.5), ('C6', 0.5), ('G5', 0.5), ('E5', 0.5), ('C5', 1.0),
        ('D5', 0.5), ('F5', 0.5), ('A5', 0.5), ('D6', 0.5), ('A5', 0.5), ('F5', 0.5), ('D5', 1.0),
        ('E5', 0.5), ('G5', 0.5), ('C6', 0.5), ('E6', 0.5), ('C6', 0.5), ('G5', 0.5), ('E5', 1.0),
        ('F5', 0.5), ('A5', 0.5), ('G5', 0.5), ('F5', 0.5), ('E5', 0.5), ('D5', 0.5), ('C5', 1.0)
    ]
    
    # Repeat to make it long enough for 15s loop
    full_melody = melody * 4
    
    with wave.open(filename, 'w') as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(sample_rate)
        
        for note_name, duration_beats in full_melody:
            freq = notes.get(note_name, 0)
            duration = duration_beats * beat_duration
            if freq > 0:
                wav_file.writeframes(generate_tone(freq, duration, sample_rate))
            else:
                wav_file.writeframes(b'\x00\x00' * int(sample_rate * duration))

output_path = "/home/ubuntu/na-boa-game/client/public/sounds/competition_music.wav"
generate_light_music(output_path)
print(f"Generated light music at {output_path}")
