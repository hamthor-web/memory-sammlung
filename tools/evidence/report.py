"""Read-only replay. No check, deployment or notification writes."""
import json
import os
import subprocess
import sys
from datetime import datetime
from pathlib import Path

REPO = 'hamthor-web/memory-sammlung'
BASE = '6335951bb83c4cd93f73174a7265ae5d8581acad'
HEAD = '1d58eb4f57f60479482d2009c2b3db1d416f0493'
MERGE = '3272618de3d76b5d6251a872a28aa9c42a45b64c'
PARENT = 'd7f340df8629630cc7084b5106baace7a14d7bac'
CASES = [('test-profile-offline', {'regression','puzzle-touch'},51207862389,51207872917),
         ('test-word-trees', {'tree-regression'},51207862391,51207872837)]


def api(path, repo=REPO):
    raw = subprocess.check_output(['gh','api',f'repos/{repo}/{path}'], timeout=30, stderr=subprocess.DEVNULL)
    return json.loads(raw)


def check(ok, detail):
    if not ok:
        raise ValueError(detail)


def preflight():
    # Local operator access only. Never put private content into reports.
    source = os.environ['RULES_REPO']
    revision = api('commits/main',source)['sha']
    for name in ('AGENTS.md','PROJEKTE.md','QUALITAET.md',
                 'Arbeitsgrundsatz_und_Entwicklungsautomatisierung.md'):
        check(api(f'contents/{name}?ref={revision}',source)['size'] > 0,'rules missing')
    check(os.environ['REVIEWED_REVISION'] == revision,'review updated rules first')
    check(Path('README.md').stat().st_size,'missing project notes')
    git = lambda *args: subprocess.check_output(['git',*args],text=True).strip()
    check(git('branch','--show-current') == 'pilot/check-evidence','wrong branch')
    check(not git('diff','--name-only',BASE,'--','.',':(exclude)tools/evidence/**'),
          'unexpected baseline changes')


def scope(paths):
    if paths and all(p == 'README.md' or (p.startswith('docs/') and p.endswith('.md'))
                     for p in paths):
        return 'documentation review + all mandatory checks'
    return 'full regression, offline, Android and visual evidence'


def classify(push, pr, same_tree, same_base):
    if not pr or not same_tree or not same_base or push != pr:
        return 'separate'
    return 'candidate only' if all(s == 'success' for s in push.values()) and push else 'separate'


def replay(cases=CASES):
    preflight()
    head, merge = [api('git/commits/'+sha) for sha in (HEAD,MERGE)]
    same_tree = head['tree']['sha'] == merge['tree']['sha']
    same_base = [p['sha'] for p in merge['parents']] == [PARENT,HEAD]
    results = [{},{}]
    totals = [0,0]
    for workflow, expected, push, pr in cases:
        for i, run in enumerate((push,pr)):
            path = 'actions/runs/'+str(run)
            meta = api(path)
            check(meta['event'] == ('push','pull_request')[i] and meta['head_sha']==HEAD
                  and meta['path']==f'.github/workflows/{workflow}.yml'
                  and meta['run_attempt']==1, 'unexpected event or revision')
            data = api(path+'/jobs')
            jobs = data['jobs']
            check(len(jobs)==data['total_count']==len(expected)
                  and {j['name'] for j in jobs}==expected,'job list changed')
            for job in jobs:
                status = job['conclusion'] or 'pending'
                exceptions = [(s['name'],s['conclusion']) for s in job['steps']
                              if s['conclusion']!='success']
                print(run,job['name'],status,exceptions)
                check(job['steps'] and not exceptions and status=='success','incomplete evidence')
                results[i][job['name']] = status
                totals[i] += (datetime.fromisoformat(job['completed_at']) -
                              datetime.fromisoformat(job['started_at'])).total_seconds()
            check(meta['conclusion']=='success','run not successful')
    print('Job seconds push/PR', totals, classify(*results,same_tree,same_base))
    print('No checks waived. Visual review and release decision remain separate.')


if __name__=='__main__':
    try:
        replay()
    except ValueError as error:
        print("Incomplete report:",error,file=sys.stderr)
        sys.exit(1)
    except Exception as error:
        print('Incomplete report:',type(error).__name__,file=sys.stderr)
        sys.exit(1)
