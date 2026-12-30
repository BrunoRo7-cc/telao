// Telão: captura o áudio de um processo (ou de tudo menos um processo) no Windows 10 2004+ / 11.
// Uso: telao-audio.exe window <hwnd> | include <pid> | exclude <pid>
//      telao-audio.exe keys <id>:<mods>:<s|v><hex> ...   avisa quando essas teclas descem (+id) e sobem (-id), com qualquer programa na frente
// Saída: PCM 16 bits, 48 kHz, estéreo, intercalado, no stdout. Termina quando o stdin fecha.
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <initguid.h>
#include <mmdeviceapi.h>
#include <audioclient.h>
#include <propidl.h>
#include <cstdio>
#include <cstdlib>
#include <cstring>

typedef struct { DWORD TargetProcessId; DWORD ProcessLoopbackMode; } TL_LOOPBACK_PARAMS;
typedef struct { DWORD ActivationType; TL_LOOPBACK_PARAMS Loopback; } TL_ACTIVATION_PARAMS;
DEFINE_GUID(TL_IID_IAgileObject, 0x94ea2b94, 0xe9cc, 0x49e0, 0xc0, 0xff, 0xee, 0x64, 0xca, 0x8f, 0x5b, 0x90);

struct Handler : public IActivateAudioInterfaceCompletionHandler {
  LONG ref = 1; HANDLE ev = nullptr; HRESULT result = E_FAIL; IAudioClient* client = nullptr;
  ULONG STDMETHODCALLTYPE AddRef() override { return InterlockedIncrement(&ref); }
  ULONG STDMETHODCALLTYPE Release() override { LONG r = InterlockedDecrement(&ref); if (!r) delete this; return r; }
  HRESULT STDMETHODCALLTYPE QueryInterface(REFIID riid, void** ppv) override {
    if (riid == IID_IUnknown || riid == IID_IActivateAudioInterfaceCompletionHandler || riid == TL_IID_IAgileObject) { *ppv = this; AddRef(); return S_OK; }
    *ppv = nullptr; return E_NOINTERFACE;
  }
  HRESULT STDMETHODCALLTYPE ActivateCompleted(IActivateAudioInterfaceAsyncOperation* op) override {
    HRESULT hrAct = E_FAIL; IUnknown* unk = nullptr;
    result = op->GetActivateResult(&hrAct, &unk);
    if (SUCCEEDED(result)) result = hrAct;
    if (SUCCEEDED(result) && unk) result = unk->QueryInterface(IID_IAudioClient, (void**)&client);
    if (unk) unk->Release();
    SetEvent(ev); return S_OK;
  }
};

static DWORD WINAPI watchStdin(LPVOID) {
  char b[64]; DWORD n; HANDLE in = GetStdHandle(STD_INPUT_HANDLE);
  while (ReadFile(in, b, sizeof b, &n, nullptr) && n > 0) {}
  ExitProcess(0); return 0;
}
static void fail(const char* what, HRESULT hr) { fprintf(stderr, "ERR %s 0x%08lx\n", what, (unsigned long)hr); fflush(stderr); ExitProcess(2); }

// ---- teclas: olha só as pedidas, sem gancho no teclado e sem tirar a tecla de ninguém ----
// mods: * vale com qualquer uma junto; senão a soma exata de 1 Ctrl, 2 Shift, 4 Alt. s = posição física da tecla, v = código virtual.
struct Key { char id[8]; int mods; bool scan; UINT code, vk; bool on; };
static bool held(int vk) { return vk && (GetAsyncKeyState(vk) & 0x8000) != 0; }
static int keys(int argc, char** argv) {
  Key k[8]; int n = 0;
  for (int i = 2; i < argc && n < 8; i++) {
    char mods[4], kind; unsigned code;
    if (sscanf(argv[i], "%7[a-z]:%3[0-9*]:%c%x", k[n].id, mods, &kind, &code) != 4 || (kind != 's' && kind != 'v')) { fprintf(stderr, "ERR tecla\n"); return 1; }
    k[n].mods = mods[0] == '*' ? -1 : atoi(mods); k[n].scan = kind == 's'; k[n].code = code; k[n].vk = kind == 'v' ? code : 0; k[n].on = false; n++;
  }
  if (!n) { fprintf(stderr, "ERR uso\n"); return 1; }
  CreateThread(nullptr, 0, watchStdin, nullptr, 0, nullptr);
  HANDLE out = GetStdHandle(STD_OUTPUT_HANDLE);
  for (unsigned t = 0;; t++) {
    if (t % 100 == 0) { // a mesma posição tem outro código em cada layout de teclado: vale o do programa da frente
      HKL lay = GetKeyboardLayout(GetWindowThreadProcessId(GetForegroundWindow(), nullptr));
      for (int i = 0; i < n; i++) if (k[i].scan) { UINT v = MapVirtualKeyExW(k[i].code, 3 /* MAPVK_VSC_TO_VK_EX */, lay); if (v) k[i].vk = v; }
    }
    const int mods = (held(VK_CONTROL) ? 1 : 0) | (held(VK_SHIFT) ? 2 : 0) | (held(VK_MENU) ? 4 : 0);
    for (int i = 0; i < n; i++) {
      const bool key = held((int)k[i].vk), on = key && (k[i].on || k[i].mods < 0 || k[i].mods == mods);
      if (on == k[i].on) continue;
      k[i].on = on; char b[16]; DWORD w; int l = snprintf(b, sizeof b, "%c%s\n", on ? '+' : '-', k[i].id);
      if (!WriteFile(out, b, (DWORD)l, &w, nullptr)) return 0;
    }
    Sleep(10);
  }
}

int main(int argc, char** argv) {
  if (argc >= 3 && !strcmp(argv[1], "keys")) return keys(argc, argv);
  if (argc < 3) { fprintf(stderr, "ERR uso\n"); return 1; }
  DWORD pid = 0, mode = 0; // 0 = incluir árvore do processo, 1 = excluir
  if (!strcmp(argv[1], "window")) { HWND h = (HWND)(UINT_PTR)_strtoui64(argv[2], nullptr, 10); GetWindowThreadProcessId(h, &pid); }
  else { pid = strtoul(argv[2], nullptr, 10); if (!strcmp(argv[1], "exclude")) mode = 1; }
  if (!pid) fail("pid", E_INVALIDARG);
  CreateThread(nullptr, 0, watchStdin, nullptr, 0, nullptr);
  HRESULT hr = CoInitializeEx(nullptr, COINIT_MULTITHREADED);
  if (FAILED(hr)) fail("coinit", hr);

  TL_ACTIVATION_PARAMS params = {}; params.ActivationType = 1; params.Loopback.TargetProcessId = pid; params.Loopback.ProcessLoopbackMode = mode;
  PROPVARIANT pv; PropVariantInit(&pv); pv.vt = VT_BLOB; pv.blob.cbSize = sizeof params; pv.blob.pBlobData = (BYTE*)&params;
  Handler* h = new Handler(); h->ev = CreateEventW(nullptr, FALSE, FALSE, nullptr);
  IActivateAudioInterfaceAsyncOperation* op = nullptr;
  hr = ActivateAudioInterfaceAsync(L"VAD\\Process_Loopback", IID_IAudioClient, &pv, h, &op);
  if (FAILED(hr)) fail("activate", hr);
  if (WaitForSingleObject(h->ev, 5000) != WAIT_OBJECT_0) fail("timeout", E_FAIL);
  if (FAILED(h->result) || !h->client) fail("activate-result", h->result);
  IAudioClient* client = h->client;

  WAVEFORMATEX wf = {}; wf.wFormatTag = WAVE_FORMAT_PCM; wf.nChannels = 2; wf.nSamplesPerSec = 48000; wf.wBitsPerSample = 16;
  wf.nBlockAlign = 4; wf.nAvgBytesPerSec = 48000 * 4;
  hr = client->Initialize(AUDCLNT_SHAREMODE_SHARED, AUDCLNT_STREAMFLAGS_LOOPBACK | AUDCLNT_STREAMFLAGS_EVENTCALLBACK | AUDCLNT_STREAMFLAGS_AUTOCONVERTPCM,
                          200000, 0, &wf, nullptr);
  if (FAILED(hr)) fail("initialize", hr);
  HANDLE sampleEv = CreateEventW(nullptr, FALSE, FALSE, nullptr);
  hr = client->SetEventHandle(sampleEv); if (FAILED(hr)) fail("event", hr);
  IAudioCaptureClient* cap = nullptr;
  hr = client->GetService(IID_IAudioCaptureClient, (void**)&cap); if (FAILED(hr)) fail("service", hr);
  hr = client->Start(); if (FAILED(hr)) fail("start", hr);
  fprintf(stderr, "OK %lu\n", (unsigned long)pid); fflush(stderr);

  HANDLE out = GetStdHandle(STD_OUTPUT_HANDLE);
  static BYTE zeros[48000 * 4];
  for (;;) {
    WaitForSingleObject(sampleEv, 100);
    UINT32 next = 0;
    while (SUCCEEDED(cap->GetNextPacketSize(&next)) && next > 0) {
      BYTE* data; UINT32 frames; DWORD flags;
      if (FAILED(cap->GetBuffer(&data, &frames, &flags, nullptr, nullptr))) break;
      DWORD bytes = frames * 4, wrote;
      const bool silent = (flags & AUDCLNT_BUFFERFLAGS_SILENT) != 0;
      const BYTE* src = silent ? zeros : data;
      if (silent && bytes > sizeof zeros) bytes = sizeof zeros;
      if (!WriteFile(out, src, bytes, &wrote, nullptr)) ExitProcess(0);
      cap->ReleaseBuffer(frames);
    }
  }
}
