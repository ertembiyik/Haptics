#!/bin/sh

set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname "$0")" && pwd)
PROJECT_ROOT=$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)
OUTPUT_PATH="${1:-$PROJECT_ROOT/Haptics/Resources}"

if ! command -v swift-package-list >/dev/null 2>&1; then
    echo "warning: swift-package-list not installed" >&2
    exit 0
fi

mkdir -p "$OUTPUT_PATH"

if [ -n "${BUILD_DIR:-}" ]; then
    SOURCE_PACKAGES_PATH="${BUILD_DIR%/Build/*}/SourcePackages"
fi

swift-package-list "$PROJECT_ROOT/Haptics.xcodeproj" \
    ${SOURCE_PACKAGES_PATH:+--custom-source-packages-path "$SOURCE_PACKAGES_PATH"} \
    --output-type settings-bundle \
    --output-path "$OUTPUT_PATH" \
    --requires-license
