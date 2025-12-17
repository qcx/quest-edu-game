import wave
import math
import struct
import random
import os

def generate_wave(filename, duration, frequency_func, volume=0.5, sample_rate=44100):
    n_frames = int(duration * sample_rate)
    data = []
    for i in range(n_frames):
        t = i / sample_rate
        freq = frequency_func(t, duration)
        # Onda quadrada para som 8-bit
        value = int(volume * 32767 * (1 if math.sin(2 * math.pi * freq * t) > 0 else -1))
        data.append(struct.pack('<h', value))
    
    os.makedirs(os.path.dirname(filename), exist_ok=True)
    with wave.open(filename, 'w') as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(sample_rate)
        f.writeframes(b''.join(data))
    print(f"Gerado: {filename}")

def generate_noise(filename, duration, volume=0.5, sample_rate=44100):
    n_frames = int(duration * sample_rate)
    data = []
    for i in range(n_frames):
        value = int(volume * 32767 * (random.random() * 2 - 1))
        data.append(struct.pack('<h', value))
    
    os.makedirs(os.path.dirname(filename), exist_ok=True)
    with wave.open(filename, 'w') as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(sample_rate)
        f.writeframes(b''.join(data))
    print(f"Gerado ruído: {filename}")

# Som de esforço (levantamento de peso) - tom grave subindo
generate_wave(
    '/home/ubuntu/na-boa-game/client/public/sounds/grunt.wav', 
    0.3, 
    lambda t, d: 100 + (t/d) * 50
)

# Som de passos rápidos (corrida) - ruído curto
generate_noise(
    '/home/ubuntu/na-boa-game/client/public/sounds/step.wav', 
    0.05, 
    volume=0.3
)

# Som de apito (início/fim)
generate_wave(
    '/home/ubuntu/na-boa-game/client/public/sounds/whistle.wav', 
    0.5, 
    lambda t, d: 2000 + 500 * math.sin(20 * math.pi * t)
)
