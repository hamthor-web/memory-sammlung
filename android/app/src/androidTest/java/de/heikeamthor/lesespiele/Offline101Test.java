package de.heikeamthor.lesespiele;

import android.graphics.Bitmap;
import android.content.pm.ActivityInfo;
import android.os.SystemClock;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.junit.runner.RunWith;
import java.io.File;
import java.io.FileOutputStream;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import static org.junit.Assert.*;

@RunWith(AndroidJUnit4.class)
public class Offline101Test {
    private String js(ActivityScenario<MainActivity> a, String script) throws Exception {
        CountDownLatch latch = new CountDownLatch(1);
        AtomicReference<String> result = new AtomicReference<>();
        a.onActivity(activity -> activity.getBridge().getWebView().evaluateJavascript(script, value -> {
            result.set(value); latch.countDown();
        }));
        assertTrue("WebView JS timed out", latch.await(10, TimeUnit.SECONDS));
        return result.get();
    }
    private void waitFor(ActivityScenario<MainActivity> a, String expression) throws Exception {
        long end = SystemClock.elapsedRealtime() + 120000;
        while (SystemClock.elapsedRealtime() < end) {
            if ("true".equals(js(a, expression))) return;
            SystemClock.sleep(250);
        }
        fail("WebView condition not met: " + expression + " URL " + js(a, "location.href"));
    }
    private void gotoPage(ActivityScenario<MainActivity> a, String path) throws Exception {
        waitFor(a, "location.origin==='https://localhost' && document.readyState==='complete'");
        js(a, "location.href=new URL(" + org.json.JSONObject.quote(path) + ",location.origin).href");
        waitFor(a, "location.pathname===" + org.json.JSONObject.quote(path.split("[?]")[0]) +
                " && document.readyState==='complete' && !!window.CollectionSession && !!window.CollectionNative");
    }
    private void click(ActivityScenario<MainActivity> a, String selector) throws Exception {
        String q = org.json.JSONObject.quote(selector);
        waitFor(a, "!!document.querySelector("+q+")");
        js(a, "document.querySelector("+q+").click()");
    }
    private void evidence(String line) throws Exception {
        File file=new File(InstrumentationRegistry.getInstrumentation().getTargetContext().getFilesDir(),"star101-media.txt");
        try(FileOutputStream out=new FileOutputStream(file,true)){out.write((line+"\n").getBytes("UTF-8"));}
    }
    private void screenshot(ActivityScenario<MainActivity> a, String name) throws Exception {
        SystemClock.sleep(600);
        Bitmap bmp = InstrumentationRegistry.getInstrumentation().getUiAutomation().takeScreenshot();
        File file = new File(InstrumentationRegistry.getInstrumentation().getTargetContext().getFilesDir(),name+".png");
        try (FileOutputStream stream = new FileOutputStream(file)) { assertTrue(bmp.compress(Bitmap.CompressFormat.PNG,100,stream)); }
        bmp.recycle();
    }
    @Test public void prepareStars101() throws Exception {
        try(ActivityScenario<MainActivity> a=ActivityScenario.launch(MainActivity.class)) {
            gotoPage(a,"/index.html?menu=1");
            js(a,"localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'qa101',profiles:[{id:'qa101',name:'QA Sterne',level:1,count:6},{id:'qa101b',name:'QA Zweitprofil',level:1,count:6}]}))");
            gotoPage(a,"/eigenschaften.html");
            waitFor(a,"CollectionSession.profile()?.id==='qa101'");
            js(a,"(()=>{const s=MemoryProgress.createStore(localStorage);for(let i=1;i<=7;i++){s.awardStar('qa101','orchester','qa101-star-'+i,a=>a[0]);}s.awardStar('qa101b','eigenschaften','qa101-other',a=>a[0]);s.saveRound('qa101','synonymmemory',{marker:'preserve-round-101'});localStorage.setItem('qa101-progress',localStorage.getItem('memory-progress-v1:qa101'));localStorage.setItem('qa101-other',localStorage.getItem('memory-progress-v1:qa101b'));localStorage.setItem('qa101-profiles',localStorage.getItem('fuehlmemory-profiles-v1'));})()");
            waitFor(a,"CollectionSession.progress.loadStars('qa101','orchester').length===7");
        }
    }

    private void touchStarControl(ActivityScenario<MainActivity> a, String selector) throws Exception {
        String q=org.json.JSONObject.quote(selector);
        waitFor(a,"(()=>{const e=document.querySelector("+q+");return !!e && !e.hidden && e.getBoundingClientRect().width>0})()");
        String rect=js(a,"(()=>{const e=document.querySelector("+q+");e.scrollIntoView({block:'center',inline:'center'});const r=e.getBoundingClientRect();return [(r.left+r.right)/2,(r.top+r.bottom)/2,innerWidth]})()");
        org.json.JSONArray values=new org.json.JSONArray(rect);
        float[] point=new float[2];
        a.onActivity(activity -> {
            android.webkit.WebView v=activity.getBridge().getWebView();
            int[] origin=new int[2];v.getLocationOnScreen(origin);
            float scale=(float)(v.getWidth()/values.optDouble(2,1));
            point[0]=origin[0]+(float)values.optDouble(0)*scale;
            point[1]=origin[1]+(float)values.optDouble(1)*scale;
        });
        // Dispatch an Android touch to the tested WebView only, in view coordinates.
        a.onActivity(activity -> {
            android.webkit.WebView v=activity.getBridge().getWebView();
            int[] pos=new int[2];v.getLocationOnScreen(pos);
            point[0]-=pos[0];point[1]-=pos[1];
            assertTrue(point[0]>=0 && point[0]<v.getWidth() && point[1]>=0 && point[1]<v.getHeight());
        });
        long at=SystemClock.uptimeMillis();
        android.view.MotionEvent down=android.view.MotionEvent.obtain(at,at,android.view.MotionEvent.ACTION_DOWN,point[0],point[1],0);
        android.view.MotionEvent up=android.view.MotionEvent.obtain(at,at+90,android.view.MotionEvent.ACTION_UP,point[0],point[1],0);
        a.onActivity(activity -> {
            android.webkit.WebView v=activity.getBridge().getWebView();
            v.dispatchTouchEvent(down);
            v.dispatchTouchEvent(up);
        });
        down.recycle();up.recycle();
    }

    @Test public void verifyStars101() throws Exception {
        try(ActivityScenario<MainActivity> a=ActivityScenario.launch(MainActivity.class)) {
            waitFor(a,"location.pathname==='/index.html' && !!window.CollectionNative && !!window.CollectionSession && sessionStorage.getItem('memory-native-assets-verified')==='0.2.18-v76-c45a93539bc06548' && !navigator.serviceWorker.controller");
            assertEquals("true",js(a,"localStorage.getItem('memory-progress-v1:qa101')===localStorage.getItem('qa101-progress') && localStorage.getItem('memory-progress-v1:qa101b')===localStorage.getItem('qa101-other') && localStorage.getItem('fuehlmemory-profiles-v1')===localStorage.getItem('qa101-profiles')"));
            assertEquals("true",js(a,"!!localStorage.getItem('qa101-other') && !!localStorage.getItem('qa101-profiles') && JSON.parse(localStorage.getItem('qa101-profiles')).profiles.length===2"));
            evidence("Version 20 startup guard, both profiles and progress snapshots verified");
            gotoPage(a,"/eigenschaften.html");
            waitFor(a,"CollectionSession.profile()?.id==='qa101' && CollectionSession.progress.loadStars('qa101','orchester').length===7");
            js(a,"(()=>{const host=document.createElement('div');host.id='qa101Reward';host.style.cssText='position:fixed;inset:8px;z-index:10100;background:white;overflow:auto';document.body.append(host);CollectionStar.show({host,world:'orchester'});})()");
            waitFor(a,"document.querySelectorAll('#qa101Reward .star-still').length===7 && [...document.querySelectorAll('#qa101Reward .star-still img')].every(i=>i.complete&&i.naturalWidth>0)");
            for(int i=1;i<=7;i++){
                // A genuine touch is used for a replay and also for the
                // explicit playback control if WebView blocks autoplay.
                touchStarControl(a,"#qa101Reward .star-still:nth-child("+i+")");
                waitFor(a,"!document.querySelector('#qa101Reward .star-celebration').hidden");
                if("true".equals(js(a,"document.querySelector('#qa101Reward video').controls")))touchStarControl(a,"#qa101Reward video");
                waitFor(a,"(()=>{const v=document.querySelector('#qa101Reward video');return v.currentTime>.15&&!v.muted&&!v.paused&&v.videoWidth>0&&v.src.endsWith('stern-"+i+".mp4')})()");
                evidence("Star "+i+" actual offline WebView media: "+js(a,"(()=>{const v=document.querySelector('#qa101Reward video');return {src:v.src,time:v.currentTime,muted:v.muted,width:v.videoWidth,audioDecoded:v.webkitAudioDecodedByteCount??null}})()"));
                if(i==1||i==6)screenshot(a,"star101-"+i+"-portrait");
                if(i==6){
                    a.onActivity(activity -> activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE));
                    waitFor(a,"innerWidth>innerHeight");
                    assertEquals("true",js(a,"(()=>{const b=document.querySelector('#qa101Reward .star-skip').getBoundingClientRect();return b.height>=44&&b.top>=0&&b.bottom<=innerHeight+1})()"));
                    screenshot(a,"star101-6-landscape");
                    a.onActivity(activity -> activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT));
                    waitFor(a,"innerWidth<innerHeight");
                }
                touchStarControl(a,"#qa101Reward .star-skip");
                waitFor(a,"document.querySelector('#qa101Reward .star-celebration').hidden && document.querySelector('#qa101Reward video').paused");
            }
            assertEquals("true",js(a,"localStorage.getItem('memory-progress-v1:qa101')===localStorage.getItem('qa101-progress') && localStorage.getItem('memory-progress-v1:qa101b')===localStorage.getItem('qa101-other')"));
            assertEquals("true",js(a,"CollectionSession.progress.loadRound('qa101','synonymmemory').marker==='preserve-round-101'"));
            evidence("All seven stars, other profile and round marker preserved after playback");
            js(a,"CollectionStar.clear();document.getElementById('qa101Reward').remove()");
        }
    }
}
