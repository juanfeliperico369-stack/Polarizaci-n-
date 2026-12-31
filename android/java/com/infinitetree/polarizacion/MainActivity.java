package com.infinitetree.polarizacion;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

/** POLARIZACIÓN: una WebView con el juego (assets/index.html). No pide internet ni ningún permiso de datos; las notificaciones, solo si quien juega las activa. */
public class MainActivity extends Activity {
    WebView web;
    FrameLayout raiz;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0c0a10"));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> web.getHitTestResult().getType() != WebView.HitTestResult.EDIT_TEXT_TYPE);
        raiz = new FrameLayout(this);
        raiz.setBackgroundColor(Color.parseColor("#0c0a10"));
        raiz.addView(web, new FrameLayout.LayoutParams(-1, -1));
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30 ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        setContentView(raiz);
        raiz.setOnApplyWindowInsetsListener((v, in) -> { medirBordes(in); return Build.VERSION.SDK_INT >= 30 ? WindowInsets.CONSUMED : in.consumeSystemWindowInsets(); });
        pantallaCompleta();
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);                    // solo para cargar el juego desde assets
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSupportMultipleWindows(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        web.addJavascriptInterface(new Archivo(this), "PolArchivo");
        web.addJavascriptInterface(new PolSegundo(this), "PolSegundo");
        puentes();
        // La WebView solo muestra el juego; una dirección https (donar, página oficial) se abre en el navegador
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if ("file".equals(u.getScheme()) && u.getPath() != null && u.getPath().startsWith("/android_asset/")) return false;
                if ("https".equals(u.getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { }
                return true;
            }
            @Override
            public void onPageFinished(WebView v, String u) { raiz.requestApplyInsets(); }
        });
        if (b != null) web.restoreState(b); else web.loadUrl("file:///android_asset/index.html");
    }

    @SuppressWarnings("deprecation")
    void pantallaCompleta() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c == null) return;
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean si) { super.onWindowFocusChanged(si); if (si) pantallaCompleta(); }

    /** Le dice al juego cuánto dejar por lado (muesca y gestos) y sube la pantalla cuando sale el teclado. */
    @SuppressWarnings("deprecation")
    void medirBordes(WindowInsets in) {
        float d = getResources().getDisplayMetrics().density;
        int l = 0, t = 0, r = 0, b = 0, teclado;
        if (Build.VERSION.SDK_INT >= 30) {
            android.graphics.Insets s = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            l = s.left; t = s.top; r = s.right; b = s.bottom;
            teclado = in.getInsets(WindowInsets.Type.ime()).bottom;
            float nav = in.getInsetsIgnoringVisibility(WindowInsets.Type.navigationBars()).bottom / d;
            if (nav > 0 && nav <= 34) b = Math.max(b, Math.round(12 * d));
        } else {
            teclado = in.getSystemWindowInsetBottom();
            if (Build.VERSION.SDK_INT >= 28 && in.getDisplayCutout() != null) {
                android.view.DisplayCutout c = in.getDisplayCutout();
                l = c.getSafeInsetLeft(); t = c.getSafeInsetTop(); r = c.getSafeInsetRight(); b = c.getSafeInsetBottom();
            }
        }
        raiz.setPadding(0, 0, 0, teclado);
        if (teclado > 0) b = 0;
        web.evaluateJavascript("window.PolBordes&&PolBordes(" + Math.round(t / d) + "," + Math.round(r / d) + "," + Math.round(b / d) + "," + Math.round(l / d) + ")", null);
    }

    /** Puentes de cada tienda (Google Play: android/play). La descarga directa no agrega ninguno. */
    protected void puentes() { }

    @Override
    protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() { web.evaluateJavascript("window.PolAtras ? PolAtras() : false", v -> { if (!"true".equals(v)) finish(); }); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); web.evaluateJavascript("window.PolVuelve&&PolVuelve()", null); pantallaCompleta(); }

    @Override
    protected void onPause() { web.evaluateJavascript("window.dispatchEvent(new Event('pagehide'))", null); web.onPause(); super.onPause(); }

    @Override
    protected void onDestroy() { raiz.removeAllViews(); web.destroy(); super.onDestroy(); }
}
