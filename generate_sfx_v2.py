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
            # Clamp values
            val = int(sample)
            val = max(-32768, min(32767, val))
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

def generate_drum_hit(duration=0.1, start_freq=150, end_freq=60, volume=0.8):
    samples = []
    sample_rate = 44100
    num_samples = int(duration * sample_rate)
    for i in range(num_samples):
        t = i / sample_rate
        progress = t / duration
        freq = start_freq - ((start_freq - end_freq) * progress)
        
        # Sine wave + noise for snare/drum effect
        sine_val = math.sin(2 * math.pi * freq * t)
        noise_val = random.uniform(-1, 1)
        
        val = (sine_val * 0.6 + noise_val * 0.4) * 32767 * volume * (1 - progress)
        samples.append(val)
    return samples

# --- Novos Sons ---

def generate_competition_music(duration=10):
    # Loop rápido e tenso estilo "corrida"
    samples = []
    bpm = 150
    beat_duration = 60 / bpm
    total_beats = int(duration / beat_duration)
    
    # Bassline: A2 A2 G2 A2 C3 A2 G2 E2
    bass_notes = [110, 110, 98, 110, 130, 110, 98, 82]
    
    for i in range(total_beats * 4): # 4 notas por beat (semicolcheias)
        note_idx = i % len(bass_notes)
        freq = bass_notes[note_idx]
        
        # Gerar nota curta (staccato)
        note_samples = generate_square_wave(freq, beat_duration/4 * 0.8, volume=0.4)
        # Silêncio entre notas
        silence = [0] * int((beat_duration/4 * 0.2) * 44100)
        
        samples.extend(note_samples)
        samples.extend(silence)
        
        # Adicionar "hi-hat" (ruído curto) a cada beat
        if i % 4 == 0:
            # Mixar ruído no início do sample (simplificado aqui apenas adicionando depois, mas ideal seria mixar)
            # Vamos apenas inserir um ruído curto se fosse um sequenciador real, 
            # mas aqui vamos anexar sequencialmente o bassline que é o principal.
            pass

    return samples

def generate_announce():
    # Impacto positivo: Power up / Revelação
    samples = []
    # Glissando rápido subindo: C4 -> C6
    duration = 0.6
    sample_rate = 44100
    num_samples = int(duration * sample_rate)
    for i in range(num_samples):
        t = i / sample_rate
        progress = t / duration
        freq = 261.63 + (1046.50 - 261.63) * (progress ** 2) # Curva exponencial
        
        # Onda triangular para som mais "console"
        val = (2 * abs(2 * (t * freq - math.floor(t * freq + 0.5))) - 1) * 32767 * 0.6
        samples.append(val)
    return samples

def generate_suspense():
    # Ruído grave pulsante ou tambores repetidos
    samples = []
    # 4 batidas de tambor com intervalo diminuindo
    intervals = [0.8, 0.6, 0.4, 0.2, 0.1, 0.1, 0.1]
    for interval in intervals:
        samples.extend(generate_drum_hit(duration=0.15, start_freq=100, end_freq=50))
        silence_dur = interval - 0.15
        if silence_dur > 0:
            samples.extend([0] * int(silence_dur * 44100))
    
    # Final impact
    samples.extend(generate_drum_hit(duration=0.5, start_freq=80, end_freq=30, volume=1.0))
    return samples

def main():
    output_dir = "/home/ubuntu/na-boa-game/client/public/sounds"
    os.makedirs(output_dir, exist_ok=True)
    
    save_wav(f"{output_dir}/music_competition.wav", generate_competition_music(duration=8)) # Loop curto de 8s
    save_wav(f"{output_dir}/sfx_announce.wav", generate_announce())
    save_wav(f"{output_dir}/sfx_suspense.wav", generate_suspense())

if __name__ == "__main__":
    main()
