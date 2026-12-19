package de.neonsyndikat;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.view.WindowInsets;
import android.graphics.Insets;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

/** Hülle für das HTML5-Spiel: Vollbild-WebView, lädt die Spieldateien aus den App-Assets. */
public class MainActivity extends Activity {
    private WebView web;
    private final Handler main = new Handler(Looper.getMainLooper());
    /** Play-Check: JS-Timer erst 2 s nach onPause anhalten, damit das asynchrone G15-Speichern (CompressionStream) fertig wird. */
    private final Runnable pauseJs = new Runnable() { @Override public void run() { if (web != null) web.pauseTimers(); } };

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.setBackgroundColor(0xFF07070C);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false); // Play-Check: file:///android_asset bleibt erreichbar, sonst kein Dateizugriff
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient());
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        setContentView(web);
        hideSystemUi();
        applyCutoutInsets();
        if (state != null) web.restoreState(state);
        else web.loadUrl("file:///android_asset/www/index.html");
        // Play-Check: ab Android 13 (und Pflicht bei targetSdk 36) kommt Zurück über OnBackInvokedCallback, onBackPressed wird dort nicht mehr gerufen
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, new OnBackInvokedCallback() {
                @Override public void onBackInvoked() { handleBack(); }
            });
        }
    }

    /** Zurück an das Spiel geben: schließt Fenster/Menü; nur auf dem Startbildschirm wird die App verlassen. */
    private void handleBack() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript("(window.onAndroidBack && window.onAndroidBack()) ? 'ja' : 'nein'", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                if (v == null || !v.contains("ja")) moveTaskToBack(true);
            }
        });
    }


    /** Play-Check F6: Kamerausschnitt → CSS-Variablen, falls die WebView env(safe-area-*) mit 0 meldet. */
    private void applyCutoutInsets() {
        final View root = getWindow().getDecorView();
        root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override public WindowInsets onApplyWindowInsets(View v, WindowInsets insets) {
                int l = 0, r = 0, top = 0, b = 0;
                if (Build.VERSION.SDK_INT >= 28 && insets.getDisplayCutout() != null) {
                    l = insets.getDisplayCutout().getSafeInsetLeft();
                    r = insets.getDisplayCutout().getSafeInsetRight();
                    top = insets.getDisplayCutout().getSafeInsetTop();
                    b = insets.getDisplayCutout().getSafeInsetBottom();
                }
                if (Build.VERSION.SDK_INT >= 30) {
                    Insets sb = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                    l = Math.max(l, sb.left); r = Math.max(r, sb.right); top = Math.max(top, sb.top); b = Math.max(b, sb.bottom);
                }
                final String js = "document.documentElement.style.setProperty('--sai-l','" + l + "px');"
                    + "document.documentElement.style.setProperty('--sai-r','" + r + "px');"
                    + "document.documentElement.style.setProperty('--sai-t','" + top + "px');"
                    + "document.documentElement.style.setProperty('--sai-b','" + b + "px');";
                if (web != null) web.evaluateJavascript(js, null);
                return v.onApplyWindowInsets(insets);
            }
        });
        root.requestApplyInsets();
    }

    private void hideSystemUi() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemUi();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onPause() {
        // v1.0 (Akku): Spiel speichern + Schleifen anhalten, dann WebView samt JS-Timern pausieren
        web.evaluateJavascript("window.onAndroidPause && window.onAndroidPause()", null);
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web.onPause(); main.removeCallbacks(pauseJs); main.postDelayed(pauseJs, 2000);
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        main.removeCallbacks(pauseJs); web.resumeTimers(); web.onResume();
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web.evaluateJavascript("window.onAndroidResume && window.onAndroidResume()", null);
        hideSystemUi();
    }

    @Override
    protected void onDestroy() { main.removeCallbacks(pauseJs); if (web != null) { web.destroy(); web = null; } super.onDestroy(); }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() { handleBack(); } // Android 7–12
}
