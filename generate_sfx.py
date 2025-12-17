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
            # Clamp values to 16-bit range
            val = int(max(-32768, min(32767, sample)))
            wav_file.writeframes(struct.pack('<h', val))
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

# --- Sons Originais ---
def generate_click():
    return generate_square_wave(880, 0.05) + generate_square_wave(440, 0.05)

def generate_stage_start():
    samples = []
    notes = [440, 554, 659, 880] # A Major
    duration_per_note = 0.1
    for freq in notes:
        samples.extend(generate_square_wave(freq, duration_per_note))
    return samples

def generate_elimination():
    samples = []
    sample_rate = 44100
    duration = 0.5
    num_samples = int(duration * sample_rate)
    for i in range(num_samples):
        t = i / sample_rate
        freq = 440 - (330 * (t / duration))
        value = 32767 if (math.sin(2 * math.pi * freq * t) > 0) else -32768
        samples.append(value * 0.5)
    samples.extend(generate_noise(0.2, volume=0.3))
    return samples

def generate_winner():
    samples = []
    sequence = [(523.25, 0.15), (392.00, 0.15), (659.25, 0.15), (1046.50, 0.4)]
    for freq, dur in sequence:
        samples.extend(generate_square_wave(freq, dur))
    return samples

# --- Novos Sons Temáticos ---

def generate_lava(duration=3.0, sample_rate=44100):
    samples = []
    num_samples = int(duration * sample_rate)
    for i in range(num_samples):
        # Rumble (Brown noise approx)
        rumble = random.uniform(-10000, 10000)
        
        # Bubbles (random sine bursts)
        bubble = 0
        if random.random() < 0.005: 
            bubble = 20000
        
        samples.append(rumble + bubble)
    return samples

def generate_acid(duration=2.0, sample_rate=44100):
    samples = []
    num_samples = int(duration * sample_rate)
    for i in range(num_samples):
        t = i / sample_rate
        # Modulating frequency for "gloop" sound
        freq = 200 + 100 * math.sin(2 * math.pi * 5 * t)
        val = 16000 * math.sin(2 * math.pi * freq * t)
        
        # Add fizz
        val += random.uniform(-3000, 3000)
        samples.append(val)
    return samples

def generate_ice(duration=1.5, sample_rate=44100):
    samples = []
    num_samples = int(duration * sample_rate)
    for i in range(num_samples):
        t = i / sample_rate
        val = 0
        if t < 0.5:
            val += 12000 * math.sin(2 * math.pi * 2000 * t) * math.exp(-10 * t)
        if t > 0.2 and t < 0.7:
            val += 10000 * math.sin(2 * math.pi * 2500 * (t-0.2)) * math.exp(-15 * (t-0.2))
        if t > 0.5:
             val += 10000 * math.sin(2 * math.pi * 1800 * (t-0.5)) * math.exp(-10 * (t-0.5))
        samples.append(val)
    return samples

def generate_duel(duration=1.0, sample_rate=44100):
    samples = []
    num_samples = int(duration * sample_rate)
    for i in range(num_samples):
        t = i / sample_rate
        envelope = math.exp(-10 * t)
        noise = random.uniform(-32000, 32000)
        
        # Metallic ring
        ring = 16000 * math.sin(2 * math.pi * 800 * t) * math.exp(-5 * t)
        
        samples.append((noise * 0.7 + ring * 0.3) * envelope)
    return samples

def main():
    output_dir = "/home/ubuntu/na-boa-game/client/public/sounds"
    os.makedirs(output_dir, exist_ok=True)
    
    # Gerar originais (para garantir que existam)
    save_wav(f"{output_dir}/sfx_click.wav", generate_click())
    save_wav(f"{output_dir}/sfx_stage_start.wav", generate_stage_start())
    save_wav(f"{output_dir}/sfx_elimination.wav", generate_elimination())
    save_wav(f"{output_dir}/sfx_winner.wav", generate_winner())
    
    # Gerar novos temáticos
    save_wav(f"{output_dir}/sfx_lava.wav", generate_lava())
    save_wav(f"{output_dir}/sfx_acid.wav", generate_acid())
    save_wav(f"{output_dir}/sfx_ice.wav", generate_ice())
    save_wav(f"{output_dir}/sfx_duel.wav", generate_duel())

if __name__ == "__main__":
    main()
