package de.heikeamthor.lesespiele;

import android.os.Bundle;
import android.view.View;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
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
