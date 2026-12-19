#!/bin/bash
# usage: save7.sh name hash [name hash ...]
A=/cursor/stores/store-04d51982-80af-423d-aeeb-8c786d58cd76/grok-bot/agents/19047c86-2f99-4b68-a47e-3ac989453fda/attachments
while [ $# -ge 2 ]; do cp "$A/$2.jpg" "/workspace/neon-syndikat/tmp/v07/sheets/$1.jpg"; shift 2; done
ls /workspace/neon-syndikat/tmp/v07/sheets | wc -l
