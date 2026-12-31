package de.heikeamthor.lesespiele;

import android.os.Bundle;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.core.content.pm.PackageInfoCompat;
import android.view.View;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    // BridgeActivity inflates its WebView before load() creates the bridge.
    // The local APK is authoritative. Never clear WebStorage, cookies, or app data.
    @Override protected void load() {
        WebView web = findViewById(com.getcapacitor.android.R.id.webview);
        if (web != null) {
            web.getSettings().setCacheMode(WebSettings.LOAD_NO_CACHE);
            SharedPreferences prefs = getSharedPreferences("memory-resource-cache", MODE_PRIVATE);
            try {
                PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
                String installed = PackageInfoCompat.getLongVersionCode(info) + ":" + info.lastUpdateTime;
                if (!installed.equals(prefs.getString("apk", ""))) {
                    web.clearCache(true);
                    prefs.edit().putString("apk", installed).apply();
                }
            } catch (PackageManager.NameNotFoundException e) {
                // A failed version lookup must not allow stale resource bytes.
                web.clearCache(true);
            }
        }
        super.load();
        if (getBridge() != null) {
            getBridge().getWebView().getSettings().setCacheMode(WebSettings.LOAD_NO_CACHE);
        }
    }

    @Override public void onCreate(Bundle savedInstanceState) {
        registerPlugin(DocumentsPlugin.class);
        super.onCreate(savedInstanceState);
        // API 35/36 enforces edge-to-edge. Keep the entire WebView (including
        // dialogs and fixed controls) inside the actual bars and cutout.
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        View content = findViewById(android.R.id.content);
        ViewCompat.setOnApplyWindowInsetsListener(content, (view, insets) -> {
            Insets safe = insets.getInsets(WindowInsetsCompat.Type.systemBars()
                    | WindowInsetsCompat.Type.displayCutout());
            view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
            return insets;
        });
        ViewCompat.requestApplyInsets(content);
    }
    @Override public void onPause() {
        super.onPause();
        if (getBridge() != null) { getBridge().getWebView().onPause(); getBridge().getWebView().pauseTimers(); }
    }
    @Override public void onResume() {
        if (getBridge() != null) { getBridge().getWebView().resumeTimers(); getBridge().getWebView().onResume(); }
        super.onResume();
    }
}
