import wave
import math
import struct
import random
import os

def save_wav(filename, samples, sample_rate=44100):
    with wave.open(filename, 'w') as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(sample_rate)
        for sample in samples:
            wav_file.writeframes(struct.pack('<h', int(sample)))
    print(f"Gerado: {filename}")

def generate_square_wave(freq, duration, sample_rate=44100, volume=0.5):
    samples = []
    num_samples = int(duration * sample_rate)
    for i in range(num_samples):
        t = i / sample_rate
        value = 32767 if (math.sin(2 * math.pi * freq * t) > 0) else -32768
        samples.append(value * volume)
    return samples

def generate_noise(duration, sample_rate=44100, volume=0.5):
    samples = []
    num_samples = int(duration * sample_rate)
    for i in range(num_samples):
        value = random.uniform(-32768, 32767)
        samples.append(value * volume)
    return samples

def generate_click():
    # Som curto de alta frequência
    return generate_square_wave(880, 0.05) + generate_square_wave(440, 0.05)

def generate_stage_start():
    # Arpeggio ascendente rápido
    samples = []
    notes = [440, 554, 659, 880] # A Major
    duration_per_note = 0.1
    for freq in notes:
        samples.extend(generate_square_wave(freq, duration_per_note))
    return samples

def generate_elimination():
    # Som descendente "triste"
    samples = []
    sample_rate = 44100
    duration = 0.5
    num_samples = int(duration * sample_rate)
    for i in range(num_samples):
        t = i / sample_rate
        # Frequência cai de 440Hz para 110Hz
        freq = 440 - (330 * (t / duration))
        value = 32767 if (math.sin(2 * math.pi * freq * t) > 0) else -32768
        samples.append(value * 0.5)
    
    # Adicionar um pouco de ruído no final
    samples.extend(generate_noise(0.2, volume=0.3))
    return samples

def generate_winner():
    # Fanfarra simples
    samples = []
    # C G E C (High)
    sequence = [(523.25, 0.15), (392.00, 0.15), (659.25, 0.15), (1046.50, 0.4)]
    for freq, dur in sequence:
        samples.extend(generate_square_wave(freq, dur))
    return samples

def main():
    output_dir = "/home/ubuntu/na-boa-game/client/public/sounds"
    os.makedirs(output_dir, exist_ok=True)
    
    save_wav(f"{output_dir}/sfx_click.wav", generate_click())
    save_wav(f"{output_dir}/sfx_stage_start.wav", generate_stage_start())
    save_wav(f"{output_dir}/sfx_elimination.wav", generate_elimination())
    save_wav(f"{output_dir}/sfx_winner.wav", generate_winner())

if __name__ == "__main__":
    main()
