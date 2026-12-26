"""Compare independent reports with a single grouped read. No disk cache."""
from time import monotonic
from unittest.mock import patch
import report

for groups in ([[case] for case in report.CASES], [report.CASES]):
    start = monotonic()
    with patch.object(report, 'api', wraps=report.api) as reads:
        for group in groups:
            report.replay(group)
        print(reads.call_count, 'API reads in', round(monotonic()-start,2), 's')
