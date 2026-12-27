# PRONEX · a voz de guia em inglês: Kokoro oficial (Apache-2.0) com os sons do misaki. A mesma forma do fala.py português: fala(texto, ritmo, sons) → onda, amostras por segundo, sons, números, segundos de cada som
#   VOZEN=<pasta com kokoro-v1.0.onnx>. O modelo não diz quanto dura cada som; vai-se buscar esse número a meio dele (/encoder/Clip_output_0) e guarda-se a cópia em kokoro-tempos.onnx
import os, json, re, numpy as np, onnxruntime as ort
D = os.environ.get('VOZEN', '/home/claude/voz-en'); M = D + '/kokoro-tempos.onnx'
if not os.path.exists(M):
    import onnx; m = onnx.load(D + '/kokoro-v1.0.onnx'); m.graph.output.append(onnx.helper.make_tensor_value_info('/encoder/Clip_output_0', onnx.TensorProto.FLOAT, None)); onnx.save(m, M)
S = ort.InferenceSession(M, providers=['CPUExecutionProvider']); P = None
from misaki import en
V = json.load(open(os.environ.get('VOZ', '/home/claude/voz2') + '/wh/tts_eu_pt/assets/kokoro_config.json'))['vocab']; g2p = en.G2P(trf=False, british=False, fallback=None)   # uma palavra que ele não conheça escreve-se em NOMES
NOMES = {'Pronex': 'pɹˈOnɛks', 'Freelancer': 'fɹˈilˌænsəɹ', 'LifeCatch': 'lˈIfkˌæʧ', 'Panificadora': 'pˌɑnifikɑdˈɔɹɑ', 'Lousanense': 'lˌOzɑnˈɛnseɪ', 'Nex': 'nˈɛks', 'colour': 'kˈʌləɹ', 'colours': 'kˈʌləɹz', 'practise': 'pɹˈæktəs', 'practised': 'pɹˈæktəst', 'memorising': 'mˈɛməɹˌIzɪŋ'}
class G:
    @staticmethod
    def phonemize(t):
        for k, v in NOMES.items(): t = re.sub(r'\b' + k + r'\b', f'[{k}](/{v}/)', t)
        return g2p(t)[0].replace('ɾ', 'T' if 'T' in V else 'ɾ').replace('  ', ' ')
    @staticmethod
    def phonemes_to_input_ids(ps): return [V[c] for c in ps if c in V]
def fala(t, ritmo=1.0, ph=None):
    ps = ''.join(c for c in (ph or G.phonemize(t)) if c in V); ids = [0, *G.phonemes_to_input_ids(ps), 0]
    a, d = S.run(None, {'tokens': np.array([ids], dtype=np.int64), 'style': P[len(ps) - 1].reshape(1, 256).astype(np.float32), 'speed': np.array([ritmo], dtype=np.float32)}); a = a.ravel(); d = d.ravel().astype(float); q = len(a) / 24000 / d.sum(); return a, 24000, ps, ids, d * q
