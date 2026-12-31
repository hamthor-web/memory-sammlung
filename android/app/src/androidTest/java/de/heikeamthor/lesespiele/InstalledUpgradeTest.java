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
public class InstalledUpgradeTest {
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
    private void screenshot(ActivityScenario<MainActivity> a, String name) throws Exception {
        SystemClock.sleep(600);
        Bitmap bmp = InstrumentationRegistry.getInstrumentation().getUiAutomation().takeScreenshot();
        File file = new File(InstrumentationRegistry.getInstrumentation().getTargetContext().getFilesDir(),name+".png");
        try (FileOutputStream stream = new FileOutputStream(file)) { assertTrue(bmp.compress(Bitmap.CompressFormat.PNG,100,stream)); }
        bmp.recycle();
    }
    private void resume(ActivityScenario<MainActivity> a) throws Exception {
        waitFor(a, "!!document.querySelector('#collectionDialog[open]')");
        js(a,"[...document.querySelectorAll('#collectionDialog button')].find(x=>x.textContent==='Weiterspielen').click()");
        waitFor(a,"document.querySelectorAll('#syn-board .tile.found').length===2");
    }
    @Test public void prepareLegacy() throws Exception {
        try(ActivityScenario<MainActivity> a=ActivityScenario.launch(MainActivity.class)) {
            gotoPage(a,"/index.html?menu=1");
            js(a,"localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'qa94',profiles:[{id:'qa94',name:'QA Android',level:1,count:6},{id:'qa94b',name:'QA Zweitprofil',level:1,count:6}]}));localStorage.setItem('qa94-update-marker','preserve-me')");
            gotoPage(a,"/synonymmemory/index.html");
            click(a,"[data-mode='2']");
            js(a,"document.querySelector('#syn-name2').value='Ben'");
            click(a,"#syn-start");
            waitFor(a,"document.querySelectorAll('#syn-board .tile').length===12");
            gotoPage(a,"/index.html?menu=1");
            waitFor(a,"!!CollectionSession.progress.loadRound('qa94','synonymmemory')");
            js(a,"(()=>{const s=CollectionSession.progress.loadRound('qa94','synonymmemory');s.found=[s.deck[0].id];s.open=[];s.phase='picking';s.scores=[1,0];return CollectionSession.progress.saveRound('qa94','synonymmemory',s)})()");
            gotoPage(a,"/synonymmemory/index.html");resume(a);
            waitFor(a,"[...document.querySelectorAll('#syn-board .tile.found')].every(x=>x.textContent.trim()==='✓')");
            screenshot(a,"legacy-found");
            js(a,"CollectionSession.flush();MemoryProgress.createStore(localStorage).awardStar('qa94b','eigenschaften','qa94-star',a=>a[0]);localStorage.setItem('qa94-round-before',JSON.stringify(CollectionSession.progress.loadRound('qa94','synonymmemory')));localStorage.setItem('qa94-second-before',localStorage.getItem('memory-progress-v1:qa94b'));");
            waitFor(a,"JSON.parse(localStorage.getItem('qa94-second-before')).stars.eigenschaften.length===1");
            // Deliberately create a historical service-worker state, unlike normal native use.
            // Use the real old APK's bundled worker and actual cached old game files.
            js(a,"window.qaWorkerError='';navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(e=>window.qaWorkerError=String(e))");
            waitFor(a,"!!navigator.serviceWorker.controller || !!window.qaWorkerError");
            // An Android WebView that cannot register workers is not equivalent to a seeded stale-cache case.
            assertEquals("\"\"",js(a,"window.qaWorkerError"));
            waitFor(a,"!!navigator.serviceWorker.controller");
            gotoPage(a,"/synonymmemory/index.html");resume(a);
            waitFor(a,"[...document.querySelectorAll('#syn-board .tile.found')].every(x=>x.textContent.trim()==='✓')");
            screenshot(a,"legacy-cached-found");
        }
    }
    @Test public void inspectIntermediate() throws Exception {
        try(ActivityScenario<MainActivity> a=ActivityScenario.launch(MainActivity.class)) {
            gotoPage(a,"/index.html?menu=1");
            waitFor(a,"CollectionSession.progress.loadRound('qa94','synonymmemory')?.found.length===1");
            gotoPage(a,"/synonymmemory/index.html");resume(a);
            // The identical 0.2.15 version identifiers alone do not prove which files are used.
            System.out.println("Intermediate actual card labels: "+js(a,"[...document.querySelectorAll('#syn-board .tile.found')].map(e=>e.textContent)"));
            System.out.println("Intermediate worker controller: "+js(a,"navigator.serviceWorker.controller?.scriptURL||null"));
            screenshot(a,"intermediate-found");
            if(!"true".equals(js(a,"!!navigator.serviceWorker.controller"))){
                js(a,"window.qaWorkerError='';navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(e=>window.qaWorkerError=String(e))");
                waitFor(a,"!!navigator.serviceWorker.controller || !!window.qaWorkerError");
                assertEquals("\"\"",js(a,"window.qaWorkerError"));
            }
            waitFor(a,"!!navigator.serviceWorker.controller");
            js(a,"CollectionSession.flush();localStorage.setItem('qa94-round-before',JSON.stringify(CollectionSession.progress.loadRound('qa94','synonymmemory')))");
        }
    }
    private void bothOrientations(ActivityScenario<MainActivity> a, String name, String selector) throws Exception {
        screenshot(a,"updated-"+name+"-portrait");
        a.onActivity(activity -> activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE));
        waitFor(a,"innerWidth>innerHeight");
        js(a,"document.querySelector("+org.json.JSONObject.quote(selector)+").scrollIntoView({block:'center'})");
        screenshot(a,"updated-"+name+"-landscape-board");
        a.onActivity(activity -> activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT));
        waitFor(a,"innerWidth<innerHeight");
    }
    @Test public void verifyUpdated() throws Exception {
        try(ActivityScenario<MainActivity> a=ActivityScenario.launch(MainActivity.class)) {
            // Observe the actual native startup before issuing a test navigation.
            waitFor(a,"location.pathname==='/index.html' && !!window.CollectionNative && !!window.CollectionSession && sessionStorage.getItem('memory-native-assets-verified')==='0.2.16-v76-f03308cd5d8e9ece' && !navigator.serviceWorker.controller");
            assertEquals("true",js(a,"JSON.stringify(CollectionSession.progress.loadRound('qa94','synonymmemory'))===localStorage.getItem('qa94-round-before')"));
            assertEquals("true",js(a,"localStorage.getItem('memory-progress-v1:qa94b')===localStorage.getItem('qa94-second-before')"));
            assertEquals("true",js(a,"JSON.parse(localStorage.getItem('fuehlmemory-profiles-v1')).profiles.length===2"));
            js(a,"navigator.serviceWorker.getRegistrations().then(rs=>window.qaRegistrationCount=rs.length)");
            waitFor(a,"window.qaRegistrationCount===0");
            gotoPage(a,"/index.html?menu=1");
            assertEquals("\"preserve-me\"",js(a,"localStorage.getItem('qa94-update-marker')"));
            waitFor(a,"CollectionSession.profile()?.id==='qa94' && CollectionSession.progress.loadRound('qa94','synonymmemory')?.found.length===1");
            gotoPage(a,"/synonymmemory/index.html");resume(a);
            waitFor(a,"[...document.querySelectorAll('#syn-board .tile.found')].every(x=>x.disabled && x.querySelector('.found-image')?.naturalWidth>0 && x.querySelector('.found-label')?.textContent.length>0 && getComputedStyle(x.querySelector('.found-image')).filter==='grayscale(1)' && getComputedStyle(x).backgroundColor==='rgb(229, 229, 224)')");
            assertEquals("true",js(a,"[...document.querySelectorAll('#syn-board .tile:not(.found)')].every(x=>getComputedStyle(x).backgroundImage!=='none')"));
            assertEquals("true",js(a,"[...document.styleSheets].some(x=>x.href?.endsWith('/collection-consistency.css'))"));
            bothOrientations(a,"synonym","#syn-board .tile.found");
            click(a,"#collectionFont");
            js(a,"document.querySelector('#syn-font').value='180';document.querySelector('#syn-font').dispatchEvent(new Event('input',{bubbles:true}))");
            click(a,"#syn-settings-done");
            bothOrientations(a,"synonym-large","#syn-board .tile.found");
            click(a,"#collectionFont");
            js(a,"document.querySelector('#syn-font').value='100';document.querySelector('#syn-font').dispatchEvent(new Event('input',{bubbles:true}))");
            click(a,"#syn-settings-done");
            String[] paths={"/eigenschaften.html","/wortmemory/index.html","/synonymmemory/index.html","/prototypen/begleiter-memory/index.html"};
            String[] buttons={"#startGame","#startWordMemory","#syn-start","#setup #start"};
            for(int i=0;i<paths.length;i++){
                gotoPage(a,paths[i]);
                js(a,"[...document.querySelectorAll('#collectionDialog button')].find(x=>x.textContent==='Weiterspielen')?.click()");
                if(i==2){waitFor(a,"document.querySelectorAll('#syn-board .found-image').length===2");}
                else waitFor(a,"document.querySelector("+org.json.JSONObject.quote(buttons[i])+")?.classList.contains('memory-primary')");
                waitFor(a,"[...document.styleSheets].some(x=>x.href?.endsWith('/collection-consistency.css')) && document.fonts.check('700 24px Andika')");
                screenshot(a,"updated-game-"+i+"-portrait");
                if(i==0){
                    click(a,"#startGame");click(a,"#ready");click(a,"#fan button:last-child");
                    waitFor(a,"!!question && field.some(c=>E.matches(c,question))");
                    js(a,"document.querySelector('#cards [data-id='+JSON.stringify(field.find(c=>E.matches(c,question)).id)+']').click()");
                    waitFor(a,"!!document.querySelector('#successReading[open]')");
                    js(a,"CollectionSession.flush()");
                    gotoPage(a,"/index.html?menu=1");gotoPage(a,paths[i]);
                    waitFor(a,"!!document.querySelector('#collectionDialog[open]')");
                    js(a,"[...document.querySelectorAll('#collectionDialog button')].find(x=>x.textContent==='Weiterspielen').click()");
                    waitFor(a,"[...document.querySelectorAll('#cards .card')].some(c=>c.disabled&&getComputedStyle(c.querySelector('.front')).filter.includes('grayscale')&&c.querySelector('.front img').naturalWidth>0)");
                    bothOrientations(a,"properties","#cards");
                }else if(i==1){
                    click(a,"#startWordMemory");
                    waitFor(a,"document.querySelectorAll('#grid .card').length>=12");
                    js(a,"(()=>{const id=document.querySelector('#grid .card').dataset.pair;const cs=document.querySelectorAll('#grid [data-pair='+JSON.stringify(id)+']');cs[0].click();cs[1].click()})()");
                    waitFor(a,"!!pendingQuiz?.question && document.querySelectorAll('#choices button').length===2");
                    js(a,"document.querySelectorAll('#choices button')[pendingQuiz.question.answer==='a'?0:1].click()");
                    waitFor(a,"document.querySelectorAll('#grid .card.matched.flipped').length===2 && [...document.querySelectorAll('#grid .card.matched .front')].every(c=>getComputedStyle(c).filter.includes('grayscale')&&c.querySelector('img').naturalWidth>0)");
                    bothOrientations(a,"word","#grid");
                }else if(i==3){
                    js(a,"Object.assign(setup,{mode:1,visibility:'memory',variant:'articles',direction:'word',count:4});startRound()");
                    click(a,"#ready");waitFor(a,"game.phase==='search'");
                    js(a,"document.querySelector('#board [data-index='+JSON.stringify(String(game.cards.findIndex(c=>!c.done&&matches(game.query,c,game.direction))))+']').click()");
                    waitFor(a,"game.phase==='hit'");click(a,"#next");
                    waitFor(a,"(()=>{const c=document.querySelector('#board .card[data-state=done]');return !!c&&c.disabled&&getComputedStyle(c).filter.includes('grayscale')&&c.querySelector('img').naturalWidth>0})()");
                    bothOrientations(a,"begleiter","#board");
                }
            }
        }
    }
    @Test public void prepareBegleiterOpen96() throws Exception {
        try(ActivityScenario<MainActivity> a=ActivityScenario.launch(MainActivity.class)) {
            gotoPage(a,"/index.html?menu=1");
            js(a,"localStorage.setItem('fuehlmemory-profiles-v1',JSON.stringify({activeId:'qa96',profiles:[{id:'qa96',name:'Anna',level:1,count:6},{id:'qa96b',name:'Zweitprofil',level:1,count:6}]}))");
            gotoPage(a,"/prototypen/begleiter-memory/index.html");
            waitFor(a,"document.body.classList.contains('begleiter-layout')");
            click(a,"[data-mode='2']");click(a,"#visibility");click(a,"#visibility-options [data-value='open']");
            click(a,"#start");
            waitFor(a,"game.mode===2 && game.visibility==='open' && game.phase==='search'");
            js(a,"chooseCard(game.cards.findIndex(c=>matches(game.query,c,game.direction)))");
            waitFor(a,"game.phase==='hit'");click(a,"#next");
            waitFor(a,"game.points[0]===1 && game.cards.filter(c=>c.done).length===1");
            js(a,"(()=>{const s=checkpoint();s.completed={maschine:['qa96-prior-part']};s.units={maschine:6};s.selectedCount=8;CollectionSession.save(gameKey,s);MemoryProgress.createStore(localStorage).awardStar('qa96b','eigenschaften','qa96-star',a=>a[0]);CollectionSession.flush();localStorage.setItem('qa96-before',JSON.stringify(checkpoint()));localStorage.setItem('qa96-other',localStorage.getItem('memory-progress-v1:qa96b'));localStorage.setItem('qa96-profiles',localStorage.getItem('fuehlmemory-profiles-v1'))})()");
            waitFor(a,"JSON.parse(localStorage.getItem('qa96-other')).stars.eigenschaften.length===1");
            screenshot(a,"legacy-begleiter-open");
        }
    }

    @Test public void verifyBegleiter96() throws Exception {
        try(ActivityScenario<MainActivity> a=ActivityScenario.launch(MainActivity.class)) {
            waitFor(a,"location.pathname==='/index.html' && !!window.CollectionNative && !!window.CollectionSession && sessionStorage.getItem('memory-native-assets-verified')?.startsWith('0.2.17-') && !navigator.serviceWorker.controller");
            assertEquals("true",js(a,"localStorage.getItem('fuehlmemory-profiles-v1')===localStorage.getItem('qa96-profiles') && localStorage.getItem('memory-progress-v1:qa96b')===localStorage.getItem('qa96-other')"));
            gotoPage(a,"/prototypen/begleiter-memory/index.html");
            waitFor(a,"document.body.classList.contains('begleiter-layout') && !document.querySelector('#resume').hidden");
            assertEquals("true",js(a,"JSON.stringify(checkpoint())===localStorage.getItem('qa96-before')"));
            click(a,"#resume");
            waitFor(a,"game.visibility==='memory' && game.points[0]===1 && document.querySelectorAll('#board [data-state=covered]').length===3");
            assertEquals("true",js(a,"(()=>{const old=JSON.parse(localStorage.getItem('qa96-before'));old.round.visibility='memory';return JSON.stringify(checkpoint())===JSON.stringify(old)})()"));
            bothOrientations(a,"begleiter-96-resumed","#board");
            click(a,"#back");click(a,"[data-mode='1']");click(a,"#visibility");click(a,"#visibility-options [data-value='open']");
            click(a,"[data-mode='2']");
            waitFor(a,"document.querySelector('#visibility').disabled && setup.visibility==='memory' && document.querySelector('#visibility-options [data-value=open]').hidden");
            screenshot(a,"updated-begleiter-96-menu");
            click(a,"#start");click(a,"#replace-round");
            waitFor(a,"game.mode===2 && game.phase==='study' && game.visibility==='memory'");
            click(a,"#ready");
            waitFor(a,"game.phase==='search' && document.querySelectorAll('#board [data-state=covered]').length===game.cards.length");
            assertEquals("true",js(a,"checkpoint().completed.maschine.includes('qa96-prior-part') && localStorage.getItem('memory-progress-v1:qa96b')===localStorage.getItem('qa96-other')"));
            bothOrientations(a,"begleiter-96-new","#board");
        }
    }
}
