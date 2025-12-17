import wave
import math
import struct
import random

def generate_chiptune_wav(filename, duration=10):
    sample_rate = 44100
    num_samples = int(duration * sample_rate)
    
    with wave.open(filename, 'w') as wav_file:
        wav_file.setnchannels(1)  # Mono
        wav_file.setsampwidth(2)  # 2 bytes per sample (16-bit)
        wav_file.setframerate(sample_rate)
        
        # Melodia simples estilo arpeggio
        notes = [261.63, 329.63, 392.00, 523.25] # C Major: C4, E4, G4, C5
        tempo = 0.15 # segundos por nota
        
        for i in range(num_samples):
            t = i / sample_rate
            
            # Mudar nota baseado no tempo
            note_idx = int(t / tempo) % len(notes)
            freq = notes[note_idx]
            
            # Adicionar variação rítmica
            if int(t / (tempo * 4)) % 2 == 0:
                freq *= 1.5 # Mudança de acorde
            
            # Gerar onda quadrada (característica de 8-bit)
            value = 32767 if (math.sin(2 * math.pi * freq * t) > 0) else -32768
            
            # Aplicar envelope simples (decay)
            note_time = t % tempo
            envelope = 1.0 - (note_time / tempo)
            value = int(value * envelope * 0.5) # Volume 50%
            
            wav_file.writeframes(struct.pack('<h', value))
            
    print(f"Arquivo gerado: {filename}")

if __name__ == "__main__":
    generate_chiptune_wav("/home/ubuntu/na-boa-game/client/public/sounds/beach_soundtrack.wav")
