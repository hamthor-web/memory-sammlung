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
public class Offline104Test {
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
        File file=new File(InstrumentationRegistry.getInstrumentation().getTargetContext().getFilesDir(),"star104-media.txt");
        try(FileOutputStream out=new FileOutputStream(file,true)){out.write((line+"\n").getBytes("UTF-8"));}
    }
    private void screenshot(ActivityScenario<MainActivity> a, String name) throws Exception {
        SystemClock.sleep(600);
        Bitmap bmp = InstrumentationRegistry.getInstrumentation().getUiAutomation().takeScreenshot();
        File file = new File(InstrumentationRegistry.getInstrumentation().getTargetContext().getFilesDir(),name+".png");
        try (FileOutputStream stream = new FileOutputStream(file)) { assertTrue(bmp.compress(Bitmap.CompressFormat.PNG,100,stream)); }
        bmp.recycle();
    }
    @Test public void prepareStars104() throws Exception {
        try(ActivityScenario<MainActivity> a=ActivityScenario.launch(MainActivity.class)) {
            gotoPage(a,"/index.html?menu=1");
            js(a,"localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'qa104',profiles:[{id:'qa104',name:'QA Sterne',level:1,count:6},{id:'qa104b',name:'QA Zweitprofil',level:1,count:6}]}))");
            gotoPage(a,"/eigenschaften.html");
            waitFor(a,"CollectionSession.profile()?.id==='qa104'");
            js(a,"(()=>{const s=MemoryProgress.createStore(localStorage);for(let i=1;i<=7;i++){s.awardStar('qa104','orchester','qa104-star-'+i,a=>a[0]);}s.awardStar('qa104b','eigenschaften','qa104-other',a=>a[0]);s.saveRound('qa104','synonymmemory',{marker:'preserve-round-104'});localStorage.setItem('qa104-progress',localStorage.getItem('memory-progress-v1:qa104'));localStorage.setItem('qa104-other',localStorage.getItem('memory-progress-v1:qa104b'));localStorage.setItem('qa104-profiles',localStorage.getItem('fuehlmemory-profiles-v1'));})()");
            waitFor(a,"CollectionSession.progress.loadStars('qa104','orchester').length===7");
            SystemClock.sleep(3500);
        }
    }

    @Test public void persisted21() throws Exception {
        try(ActivityScenario<MainActivity> a=ActivityScenario.launch(MainActivity.class)) {
            waitFor(a,"location.pathname==='/index.html' && document.readyState==='complete' && !!window.CollectionSession && !!window.CollectionNative");
            assertEquals("true",js(a,"CollectionSession.profile()?.id==='qa104' && CollectionSession.progress.loadStars('qa104','orchester').length===7 && CollectionSession.progress.loadStars('qa104b','eigenschaften').length===1 && CollectionSession.progress.loadRound('qa104','synonymmemory').marker==='preserve-round-104'"));
            assertEquals("true",js(a,"localStorage.getItem('memory-progress-v1:qa104')===localStorage.getItem('qa104-progress') && localStorage.getItem('memory-progress-v1:qa104b')===localStorage.getItem('qa104-other') && localStorage.getItem('fuehlmemory-profiles-v1')===localStorage.getItem('qa104-profiles')"));
            assertEquals("true",js(a,"!!localStorage.getItem('qa104-other') && !!localStorage.getItem('qa104-profiles') && JSON.parse(localStorage.getItem('qa104-profiles')).profiles.length===2"));
            evidence("Version 21 cold start before install: both persisted profile and progress snapshots match, seven plus one stars and round marker");
        }
    }
    @Test public void verifyStars104() throws Exception {
        try(ActivityScenario<MainActivity> a=ActivityScenario.launch(MainActivity.class)) {
            waitFor(a,"location.pathname==='/index.html' && !!window.CollectionNative && !!window.CollectionSession && sessionStorage.getItem('memory-native-assets-verified')==='0.2.20-v76-838d0df21889013f' && !navigator.serviceWorker.controller");
            assertEquals("true",js(a,"localStorage.getItem('memory-progress-v1:qa104')===localStorage.getItem('qa104-progress') && localStorage.getItem('memory-progress-v1:qa104b')===localStorage.getItem('qa104-other') && localStorage.getItem('fuehlmemory-profiles-v1')===localStorage.getItem('qa104-profiles')"));
            assertEquals("true",js(a,"!!localStorage.getItem('qa104-other') && !!localStorage.getItem('qa104-profiles') && JSON.parse(localStorage.getItem('qa104-profiles')).profiles.length===2"));
            android.content.Context ctx=InstrumentationRegistry.getInstrumentation().getTargetContext();
            assertEquals("Lesespiele: Paare finden – Test",ctx.getApplicationInfo().loadLabel(ctx.getPackageManager()).toString());
            waitFor(a,"document.readyState==='complete' && !!window.CollectionCover && CollectionCover.visible() && document.fonts.status==='loaded' && document.querySelector('#coverProfile').innerText.includes('QA Sterne') && document.querySelector('#play').getBoundingClientRect().width>0 && document.title==='Lesespiele: Paare finden' && document.querySelector('#landing h1').innerText==='Lesespiele: Paare finden' && !document.querySelector('#choices').hidden");
            SystemClock.sleep(2400);
            waitFor(a,"document.querySelector('#landing h1').getBoundingClientRect().height>0 && document.getElementById('game-menu').hidden && document.documentElement.scrollWidth<=innerWidth+1");
            screenshot(a,"star104-cover");
            a.onActivity(activity -> activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE));
            waitFor(a,"innerWidth>innerHeight && document.querySelector('#landing h1').getBoundingClientRect().height>0 && document.documentElement.scrollWidth<=innerWidth+1");
            SystemClock.sleep(2800);
            screenshot(a,"star104-cover-landscape");
            a.onActivity(activity -> activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT));
            waitFor(a,"innerWidth<innerHeight && document.querySelector('#play').getBoundingClientRect().width>0");
            SystemClock.sleep(1600);
            click(a,"#play");
            waitFor(a,"!document.getElementById('game-menu').hidden && document.querySelector('#game-menu header strong').innerText==='Lesespiele: Paare finden' && document.querySelectorAll('.games .game').length===4");
            SystemClock.sleep(1800);
            screenshot(a,"star104-menu");
            evidence("Version 22 startup guard, native test label, offline cover and four-game menu verified");
            gotoPage(a,"/eigenschaften.html");
            waitFor(a,"CollectionSession.profile()?.id==='qa104' && CollectionSession.progress.loadStars('qa104','orchester').length===7");
            assertEquals("true",js(a,"CollectionSession.progress.loadRound('qa104','synonymmemory').marker==='preserve-round-104' && localStorage.getItem('memory-progress-v1:qa104')===localStorage.getItem('qa104-progress') && localStorage.getItem('memory-progress-v1:qa104b')===localStorage.getItem('qa104-other')"));
            evidence("Two profiles, round marker and star snapshots preserved");
        }
    }
}
