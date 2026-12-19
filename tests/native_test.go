// Loaded with go test -overlay in the native board package.
package board

import (
	"encoding/json"
	"os"
	"testing"
)

func TestBoardDifferential(t *testing.T) {
	data, err := os.ReadFile(os.Getenv("BOARD_INPUT"))
	if err != nil {
		t.Fatal(err)
	}
	var sources []string
	if err := json.Unmarshal(data, &sources); err != nil {
		t.Fatal(err)
	}
	out, err := os.Create(os.Getenv("BOARD_OUTPUT"))
	if err != nil {
		t.Fatal(err)
	}
	defer out.Close()
	enc := json.NewEncoder(out)
	for _, source := range sources {
		b := Parse(source)
		result := map[string]any{"source": b.Format(), "report": differentialReport(b)}
		if err := enc.Encode(result); err != nil {
			t.Fatal(err)
		}
	}
}
