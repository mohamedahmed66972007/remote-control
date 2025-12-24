import logging
import platform
import socket

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

try:
    from flask import Flask, render_template_string, request, jsonify
    import pyautogui
except ImportError:
    logger.error("Missing dependencies. Please run: pip install flask pyautogui")
    exit(1)

app = Flask(__name__)

# Disable pyautogui pause for faster reaction
pyautogui.PAUSE = 0.1
pyautogui.FAILSAFE = False

# HTML Template for the Remote Control Interface
HTML_TEMPLATE = """
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
    <title>تحكم بعيد</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        :root {
            --bg-dark: #0f1419;
            --bg-secondary: #1a1f2e;
            --button-color: #2a3f5f;
            --button-hover: #3a5a8f;
            --text-primary: #ffffff;
            --text-secondary: #a0aec0;
            --accent: #00d9ff;
        }
        
        body {
            background-color: var(--bg-dark);
            color: var(--text-primary);
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            height: 100dvh;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            touch-action: manipulation;
        }

        .header {
            padding: 12px 16px;
            background-color: var(--bg-secondary);
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            text-align: center;
        }

        .header h1 {
            font-size: 1.1rem;
            font-weight: 600;
            letter-spacing: 0.5px;
        }

        .container {
            display: flex;
            flex-direction: column;
            flex: 1;
            gap: 12px;
            padding: 12px;
            overflow-y: auto;
        }

        .touchpad-section {
            background-color: var(--bg-secondary);
            border: 2px solid rgba(0, 217, 255, 0.3);
            border-radius: 16px;
            padding: 16px;
            min-height: 200px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            user-select: none;
        }

        .touchpad-section::after {
            content: "لمس وحرك للتحكم";
            color: var(--text-secondary);
            font-size: 0.95rem;
            margin-top: 8px;
        }

        #touchpad {
            flex: 1;
            width: 100%;
            min-height: 120px;
        }

        .controls-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
            background-color: var(--bg-secondary);
            padding: 12px;
            border-radius: 12px;
            margin-bottom: 8px;
        }

        .controls-grid.arrows {
            grid-template-columns: repeat(3, 1fr);
        }

        .controls-grid.volume {
            grid-template-columns: repeat(3, 1fr);
        }

        .btn {
            background-color: var(--button-color);
            border: 2px solid rgba(0, 217, 255, 0.2);
            color: var(--text-primary);
            padding: 0;
            border-radius: 12px;
            font-size: 1.8rem;
            aspect-ratio: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
            user-select: none;
            -webkit-user-select: none;
            font-weight: 500;
            touch-action: manipulation;
        }

        .btn:active {
            background-color: var(--button-hover);
            border-color: var(--accent);
            transform: scale(0.92);
            box-shadow: 0 0 12px rgba(0, 217, 255, 0.4);
        }

        .btn:hover {
            background-color: var(--button-hover);
            border-color: var(--accent);
        }

        .btn-wide {
            grid-column: 1 / -1;
            aspect-ratio: auto;
            height: 56px;
            font-size: 1rem;
            font-weight: 600;
            letter-spacing: 0.5px;
        }

        .btn-empty {
            visibility: hidden;
            pointer-events: none;
        }

        .label {
            text-align: center;
            color: var(--text-secondary);
            font-size: 0.75rem;
            font-weight: 600;
            text-transform: uppercase;
            padding: 0 12px 8px;
            letter-spacing: 0.4px;
        }
    </style>
</head>
<body>

    <div class="header">
        <h1>🎮 جهاز التحكم عن بعد</h1>
    </div>

    <div class="container">
        
        <div class="touchpad-section">
            <div id="touchpad"></div>
        </div>

        <div class="label">أزرار الاتجاهات</div>
        <div class="controls-grid arrows">
            <button class="btn btn-empty"></button>
            <button class="btn" onclick="sendCommand('arrow_up')">⬆️</button>
            <button class="btn btn-empty"></button>
            
            <button class="btn" onclick="sendCommand('arrow_left')">⬅️</button>
            <button class="btn" onclick="sendCommand('arrow_down')">⬇️</button>
            <button class="btn" onclick="sendCommand('arrow_right')">➡️</button>
        </div>

        <button class="btn btn-wide" onclick="sendCommand('space')">مفتاح المسافة</button>

        <div class="label">التحكم بالصوت</div>
        <div class="controls-grid volume">
            <button class="btn" onclick="sendCommand('volume_down')">🔉</button>
            <button class="btn" onclick="sendCommand('volume_mute')">🔇</button>
            <button class="btn" onclick="sendCommand('volume_up')">🔊</button>
        </div>

    </div>

    <script>
        const touchpad = document.getElementById('touchpad');
        let startX, startY;
        let touchStartTime;
        const THRESHOLD = 40;

        function handleTouchStart(e) {
            if (!e.touches[0]) return;
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            touchStartTime = Date.now();
            e.preventDefault();
        }

        function handleTouchEnd(e) {
            if (startX === undefined || startY === undefined) return;

            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            const touchDuration = Date.now() - touchStartTime;
            
            const diffX = endX - startX;
            const diffY = endY - startY;

            if (touchDuration > 500) return; // Too slow, not a swipe

            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > THRESHOLD) {
                if (diffX > 0) {
                    sendCommand('swipe_right');
                } else {
                    sendCommand('swipe_left');
                }
            } else if (Math.abs(diffY) > THRESHOLD) {
                if (diffY > 0) {
                    sendCommand('swipe_down');
                } else {
                    sendCommand('swipe_up');
                }
            }
            
            startX = undefined;
            startY = undefined;
        }

        touchpad.addEventListener('touchstart', handleTouchStart, { passive: false });
        touchpad.addEventListener('touchend', handleTouchEnd, { passive: false });
        touchpad.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

        function sendCommand(action) {
            if (navigator.vibrate) {
                navigator.vibrate(30);
            }
            
            fetch('/api/command', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: action })
            }).catch(err => console.error('Error:', err));
        }
    </script>
</body>
</html>
"""

@app.route('/')
def index():
    return render_template_string(HTML_TEMPLATE)

@app.route('/api/command', methods=['POST'])
def handle_command():
    data = request.json
    action = data.get('action')
    
    logger.info(f"Received action: {action}")
    
    try:
        # Gestures
        if action == 'swipe_left':
            # 4-finger swipe left (Switch Desktop)
            # Windows: Ctrl + Win + Right
            if platform.system() == 'Windows':
                pyautogui.hotkey('ctrl', 'win', 'right')
            elif platform.system() == 'Darwin': # Mac
                pyautogui.hotkey('ctrl', 'right')

        elif action == 'swipe_right':
            # 4-finger swipe right
            # Windows: Ctrl + Win + Left
            if platform.system() == 'Windows':
                pyautogui.hotkey('ctrl', 'win', 'left')
            elif platform.system() == 'Darwin':
                pyautogui.hotkey('ctrl', 'left')

        elif action == 'swipe_up':
            # 3-finger swipe up (Task View)
            if platform.system() == 'Windows':
                pyautogui.hotkey('win', 'tab')
            elif platform.system() == 'Darwin':
                pyautogui.hotkey('ctrl', 'up')

        elif action == 'swipe_down':
            # 3-finger swipe down (Show Desktop)
            if platform.system() == 'Windows':
                pyautogui.hotkey('win', 'd')
            elif platform.system() == 'Darwin':
                pyautogui.hotkey('f11') # Expose/Show Desktop varies

        # Keys
        elif action == 'arrow_up':
            pyautogui.press('up')
        elif action == 'arrow_down':
            pyautogui.press('down')
        elif action == 'arrow_left':
            pyautogui.press('left')
        elif action == 'arrow_right':
            pyautogui.press('right')
        elif action == 'space':
            pyautogui.press('space')
        
        # Volume
        elif action == 'volume_up':
            pyautogui.press('volumeup')
        elif action == 'volume_down':
            pyautogui.press('volumedown')
        elif action == 'volume_mute':
            pyautogui.press('volumemute')
            
        return jsonify({"status": "success", "action": action})

    except Exception as e:
        logger.error(f"Error executing command: {e}")
        return jsonify({"status": "error", "message": str(e)}), 500

def get_ip_address():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        # doesn't even have to be reachable
        s.connect(('10.255.255.255', 1))
        IP = s.getsockname()[0]
    except Exception:
        IP = '127.0.0.1'
    finally:
        s.close()
    return IP

if __name__ == '__main__':
    ip = get_ip_address()
    print(f"\\n=================================================")
    print(f"Starting Remote Control Server")
    print(f"Access this URL on your phone: http://{ip}:5000")
    print(f"=================================================\\n")
    app.run(host='0.0.0.0', port=5000)
