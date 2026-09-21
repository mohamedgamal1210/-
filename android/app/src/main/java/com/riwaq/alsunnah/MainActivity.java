package com.riwaq.alsunnah;

import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.webkit.WebSettings;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private Handler mHandler;
    private Runnable mKeepAliveRunnable;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        mHandler = new Handler(Looper.getMainLooper());
        
        try {
            WebView webView = getBridge().getWebView();
            if (webView != null) {
                WebSettings settings = webView.getSettings();
                settings.setMediaPlaybackRequiresUserGesture(false);
            }
        } catch (Exception e) {}
    }

    @Override
    public void onPause() {
        super.onPause();
        dispatchWebViewVisible();
    }

    @Override
    public void onStop() {
        super.onStop();
        dispatchWebViewVisible();
        startKeepAlive();
    }

    @Override
    public void onResume() {
        super.onResume();
        stopKeepAlive();
    }

    private void dispatchWebViewVisible() {
        if (mHandler != null) {
            mHandler.postDelayed(() -> {
                try {
                    WebView webView = getBridge().getWebView();
                    if (webView != null) {
                        webView.dispatchWindowVisibilityChanged(View.VISIBLE);
                    }
                } catch (Exception e) {}
            }, 300);
        }
    }

    private void startKeepAlive() {
        stopKeepAlive();
        mKeepAliveRunnable = new Runnable() {
            @Override
            public void run() {
                try {
                    WebView webView = getBridge().getWebView();
                    if (webView != null) {
                        webView.dispatchWindowVisibilityChanged(View.VISIBLE);
                    }
                } catch (Exception e) {}
                if (mHandler != null) {
                    mHandler.postDelayed(this, 3000);
                }
            }
        };
        if (mHandler != null) {
            mHandler.postDelayed(mKeepAliveRunnable, 3000);
        }
    }

    private void stopKeepAlive() {
        if (mHandler != null && mKeepAliveRunnable != null) {
            mHandler.removeCallbacks(mKeepAliveRunnable);
            mKeepAliveRunnable = null;
        }
    }
}

