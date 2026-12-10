```json
{
  "schema_version": "grokbot/2",
  "query_id": "demo-transformer-paper",
  "run_date": "2026-12-09",
  "timezone": "UTC",
  "budget_used": { "x_searches": 3, "x_post_lookups": 1, "web_fetches": 2, "refused": 0, "steps": 6 },
  "searches": [
    { "query": "transformer paper BLEU", "date_from": "2017-06-01", "date_to": "2017-12-31", "results_returned": 25 },
    { "query": "tensor2tensor code", "date_from": "2017-06-01", "date_to": "2017-12-31", "results_returned": 12 },
    { "query": "attention only translation", "date_from": "2017-06-01", "date_to": "2017-12-31", "results_returned": 0 }
  ],
  "rows": [
    {
      "rank": 1, "seen_before": false, "problem_ids": [1],
      "title": "DEMO: Attention Is All You Need (the Transformer paper)",
      "who": "@example_poster (made-up handle for this demo)", "poster_role": "summarizer",
      "found_by": "transformer paper BLEU", "found_via": "x",
      "fit": { "level": "direct", "reason": "the paper the question asks about" },
      "x_post_url": "https://x.com/example_poster/status/1", "x_post_date": "2017-06-13",
      "primary_url": "https://arxiv.org/abs/1706.03762", "primary_kind": "paper",
      "primary_version": "", "primary_created": "2017-06-12", "primary_updated": "",
      "opened_primary": true, "read_depth": ["abstract"],
      "evidence": ["numbers"],
      "post_claims": [ { "text": "new model gets 29 BLEU on English-German" } ],
      "claims": [
        { "text": "We propose a new simple network architecture, the Transformer, based solely on attention mechanisms, dispensing with recurrence and convolutions entirely.", "where": "Abstract", "measured_on": "", "qualifiers": [], "limits": [] },
        { "text": "Our model achieves 28.4 BLEU on the WMT 2014 English-to-German translation task", "where": "Abstract", "measured_on": "WMT 2014 English-to-German", "qualifiers": [], "limits": [] }
      ],
      "idea": "An attention-only translation model that beat earlier results", "confidence": "high",
      "confidence_reason": "numbers copied from the abstract",
      "status_flags": [],
      "checks": [ { "check": "post_vs_primary", "result": "post says 29 BLEU; abstract says 28.4" } ],
      "notes": ""
    },
    {
      "rank": 2, "seen_before": false, "problem_ids": [1],
      "title": "DEMO: Tensor2Tensor, the library the paper's code was released in",
      "who": "@example_poster (made-up handle for this demo)", "poster_role": "unknown",
      "found_by": "tensor2tensor code", "found_via": "x",
      "fit": { "level": "direct", "reason": "where the paper's code lives" },
      "x_post_url": "https://x.com/example_poster/status/2", "x_post_date": "2017-06-20",
      "primary_url": "https://github.com/tensorflow/tensor2tensor", "primary_kind": "code",
      "primary_version": "", "primary_created": "", "primary_updated": "",
      "opened_primary": true, "read_depth": ["readme"],
      "evidence": ["code"],
      "post_claims": [],
      "claims": [
        { "text": "Tensor2Tensor, or T2T for short, is a library of deep learning models and datasets designed to make deep learning more accessible and accelerate ML research.", "where": "README", "measured_on": "", "qualifiers": [], "limits": [] }
      ],
      "idea": "The official code home for the paper (my word: official)", "confidence": "medium",
      "confidence_reason": "README read; files not listed",
      "status_flags": [],
      "checks": [ { "check": "files_listed", "result": "github.com/tensorflow/tensor2tensor: README.md, setup.py" } ],
      "notes": ""
    },
    {
      "rank": 3, "seen_before": false, "problem_ids": [1],
      "title": "DEMO: a post saying the model trained in under a day",
      "who": "@example_other (made-up handle for this demo)", "poster_role": "unknown",
      "found_by": "transformer paper BLEU", "found_via": "x",
      "fit": { "level": "adjacent", "reason": "about training cost, not the result" },
      "x_post_url": "https://x.com/example_other/status/3", "x_post_date": "2017-06-14",
      "primary_url": null, "primary_kind": "x_only",
      "primary_version": "", "primary_created": "", "primary_updated": "",
      "opened_primary": false, "read_depth": ["snippet"],
      "evidence": ["opinion"],
      "post_claims": [ { "text": "trained in less than a day" } ],
      "claims": [],
      "idea": "", "confidence": "low", "confidence_reason": "an X post only",
      "status_flags": ["unverified"],
      "checks": [],
      "notes": "Not found in a primary source; searched the paper's abstract page for 'day'."
    }
  ],
  "people": [],
  "nothing_found": [],
  "rejected": [],
  "not_reached": [],
  "refused_calls": []
}
```
