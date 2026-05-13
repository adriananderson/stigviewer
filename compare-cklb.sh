#!/bin/bash

# Compare two CKLB files focusing on user-editable fields

ORIGINAL="$1"
SAVED="$2"

if [ -z "$ORIGINAL" ] || [ -z "$SAVED" ]; then
    echo "Usage: $0 <original.cklb> <saved.cklb>"
    exit 1
fi

echo "Comparing CKLB files..."
echo "Original: $ORIGINAL"
echo "Saved: $SAVED"
echo ""

# Extract and compare key metadata
echo "=== Metadata Comparison ==="
echo "Original ID: $(jq -r '.id' "$ORIGINAL")"
echo "Saved ID: $(jq -r '.id' "$SAVED")"
echo ""

# Count rules
ORIG_COUNT=$(jq '.stigs[0].rules | length' "$ORIGINAL")
SAVED_COUNT=$(jq '.stigs[0].rules | length' "$SAVED")
echo "Original rule count: $ORIG_COUNT"
echo "Saved rule count: $SAVED_COUNT"
echo ""

# Compare first rule in detail
echo "=== First Rule Comparison ==="
echo "Checking if UUIDs are preserved..."
ORIG_UUID=$(jq -r '.stigs[0].rules[0].uuid' "$ORIGINAL")
SAVED_UUID=$(jq -r '.stigs[0].rules[0].uuid' "$SAVED")
echo "Original UUID: $ORIG_UUID"
echo "Saved UUID: $SAVED_UUID"
if [ "$ORIG_UUID" = "$SAVED_UUID" ]; then
    echo "✓ UUID preserved"
else
    echo "✗ UUID changed"
fi
echo ""

# Check for user-editable fields that changed
echo "=== User-Editable Fields Changed ==="
for i in $(seq 0 $((ORIG_COUNT - 1))); do
    ORIG_STATUS=$(jq -r ".stigs[0].rules[$i].status" "$ORIGINAL")
    SAVED_STATUS=$(jq -r ".stigs[0].rules[$i].status" "$SAVED")
    RULE_ID=$(jq -r ".stigs[0].rules[$i].group_id" "$ORIGINAL")

    if [ "$ORIG_STATUS" != "$SAVED_STATUS" ]; then
        echo "Rule $RULE_ID: status changed from '$ORIG_STATUS' to '$SAVED_STATUS'"
    fi

    ORIG_DETAILS=$(jq -r ".stigs[0].rules[$i].finding_details" "$ORIGINAL" | head -c 50)
    SAVED_DETAILS=$(jq -r ".stigs[0].rules[$i].finding_details" "$SAVED" | head -c 50)
    if [ "$ORIG_DETAILS" != "$SAVED_DETAILS" ]; then
        echo "Rule $RULE_ID: finding_details changed"
    fi

    ORIG_COMMENTS=$(jq -r ".stigs[0].rules[$i].comments" "$ORIGINAL")
    SAVED_COMMENTS=$(jq -r ".stigs[0].rules[$i].comments" "$SAVED")
    if [ "$ORIG_COMMENTS" != "$SAVED_COMMENTS" ]; then
        echo "Rule $RULE_ID: comments changed"
    fi
done

echo ""
echo "=== Checking for Unexpected Changes ==="
# Check if certain fields that should NOT change have changed
FIELDS_TO_CHECK="classification stig_name stig_id version"
for field in $FIELDS_TO_CHECK; do
    ORIG_VAL=$(jq -r ".stigs[0].$field // .stigs[0].rules[0].$field" "$ORIGINAL")
    SAVED_VAL=$(jq -r ".stigs[0].$field // .stigs[0].rules[0].$field" "$SAVED")
    if [ "$ORIG_VAL" != "$SAVED_VAL" ]; then
        echo "⚠ $field changed from '$ORIG_VAL' to '$SAVED_VAL'"
    fi
done

echo ""
echo "=== Semantic Diff (ignoring formatting) ==="
echo "Creating normalized versions for comparison..."
TEMP_ORIG=$(mktemp)
TEMP_SAVED=$(mktemp)
jq --sort-keys 'walk(if type == "object" then . else . end)' "$ORIGINAL" > "$TEMP_ORIG"
jq --sort-keys 'walk(if type == "object" then . else . end)' "$SAVED" > "$TEMP_SAVED"

DIFF_COUNT=$(diff "$TEMP_ORIG" "$TEMP_SAVED" | grep -E "^[<>]" | wc -l)
if [ "$DIFF_COUNT" -eq 0 ]; then
    echo "✓ Files are semantically identical (ignoring formatting)"
else
    echo "Found $DIFF_COUNT semantic differences"
    echo "First 20 differences:"
    diff "$TEMP_ORIG" "$TEMP_SAVED" | grep -E "^[<>]" | head -20
fi

rm -f "$TEMP_ORIG" "$TEMP_SAVED"
