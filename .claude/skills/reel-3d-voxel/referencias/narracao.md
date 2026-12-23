# Narração, trilha e efeitos (ElevenLabs)

## Voz

1. `voices_list_mine`: use a voz clonada da pessoa (`category: cloned`). Se houver mais de uma, a mais recente. O código vem sempre dessa consulta; nunca escreva um na skill.
2. Não há clone? Chame `voices_clone_in_browser` e mande o link exato. Só a pessoa pode enviar a amostra e confirmar a autorização. Espere ela dizer que salvou.
   - Amostra: 1 a 2 minutos, lugar silencioso, sem música. Se só houver um vídeo, extraia o áudio com ffmpeg, corte trechos com efeitos sonoros e entregue um MP3 para ela enviar.
   - Enquanto espera, adiante as cenas com `--rascunho`. Não troque por outra voz sem avisar.
3. `creative_create_flow`, depois `creative_generate_speech` com `model_id: eleven_v4`, `generations_count: 1`, `model_parameters: {"language_code":"pt"}`. Comece o texto com `[confident, conversational, fast-paced]` e separe os blocos com linha em branco.
4. `creative_transcribe_audio` (`eleven_scribe_v1`), ligado ao nó da voz, dá o tempo de cada palavra.
5. Consulte `creative_get_flow_run_status` até concluir. Nunca repita a geração para "tentar de novo": cobra outra vez.
6. Baixe com `curl` o áudio para `audio/voz.mp3` e o `words_download_url` para `audio/words.json`. Depois, `python3 ferramentas/prep.py`.

O `prep.py` compara a voz com as marcações. Em `CONFERIR`, veja se a pausa cai mesmo no início de uma palavra; se cair, corrija o `start` dela (e o `end` da anterior) e rode de novo. Pausa no meio de uma frase pode ser só respiro.

## Trilha e efeitos

Reaproveite os de um reel anterior, se a pasta existir. Senão, gere com `creative_generate_in_flow` e salve em `audio/<nome>.mp3`. O que faltar é pulado com aviso.

| Arquivo | Modelo e duração | Pedido |
|---|---|---|
| `music` | `eleven_music_v2_5`, duração do filme + 10 s, `lyrics_type: instrumental` | Playful, punchy lo-fi hip hop beat for an animated voxel explainer reel. Muted plucky synth, warm bass, crisp snaps and light percussion, late-night mood, curious and confident. 100 BPM, steady groove, leaves space for a voiceover, starts immediately with the beat, clean ending. |
| `pop` | `eleven_text_to_sound_v3`, 0.5 s | Single short paper card flick and pop, tactile UI pop, dry, no music |
| `poof` | 0.8 s | Single short soft cartoon cloud poof, airy puff of smoke, dry, no music |
| `whoosh` | 0.6 s | Fast smooth camera whoosh transition, short, airy, dry |
| `slam` | 1.2 s | Heavy neon sign slams down with a deep thud and brief electric buzz, dramatic impact |
| `win` | 1.5 s | Bright cheerful success chime with small confetti pop, short, game-like |
| `buzz` | 0.8 s | Game show wrong answer buzzer, short, playful, not harsh |

Custo de referência para 1 minuto: voz e transcrição, cerca de 680 créditos; o conjunto completo com trilha e efeitos, cerca de 1.200. Informe o gasto na entrega.
