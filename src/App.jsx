import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Play, Pause, RotateCcw, Shuffle, StepForward } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
// import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const ALGORITHMS = {
  bubble: "Bubble Sort",
  insertion: "Insertion Sort",
  quick: "Quicksort",
  merge: "Merge Sort",
  heap: "Heap Sort",
};

function randomArray(size, min = 10, max = 100) {
  return Array.from({ length: size }, () => Math.floor(Math.random() * (max - min + 1)) + min);
}

function clone(arr) {
  return [...arr];
}

function pushFrame(frames, array, active = [], sorted = [], pivot = null, note = "") {
  frames.push({
    array: clone(array),
    active: [...active],
    sorted: [...sorted],
    pivot,
    note,
  });
}

function bubbleSortFrames(input) {
  const arr = clone(input);
  const frames = [];
  const sorted = new Set();

  pushFrame(frames, arr, [], [], null, "Initial array");

  for (let i = 0; i < arr.length; i += 1) {
    let swapped = false;
    for (let j = 0; j < arr.length - i - 1; j += 1) {
      pushFrame(frames, arr, [j, j + 1], [...sorted], null, `Compare ${arr[j]} and ${arr[j + 1]}`);
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
        pushFrame(frames, arr, [j, j + 1], [...sorted], null, `Swap ${arr[j + 1]} and ${arr[j]}`);
      }
    }
    sorted.add(arr.length - i - 1);
    pushFrame(frames, arr, [], [...sorted], null, `${arr[arr.length - i - 1]} is in final position`);
    if (!swapped) break;
  }

  for (let i = 0; i < arr.length; i += 1) sorted.add(i);
  pushFrame(frames, arr, [], [...sorted], null, "Array sorted");
  return frames;
}

function insertionSortFrames(input) {
  const arr = clone(input);
  const frames = [];
  pushFrame(frames, arr, [], [0], null, "Initial array");

  for (let i = 1; i < arr.length; i += 1) {
    const key = arr[i];
    let j = i - 1;
    pushFrame(frames, arr, [i], Array.from({ length: i }, (_, idx) => idx), null, `Pick ${key} to insert`);

    while (j >= 0 && arr[j] > key) {
      pushFrame(frames, arr, [j, j + 1], Array.from({ length: i }, (_, idx) => idx), null, `Shift ${arr[j]} right`);
      arr[j + 1] = arr[j];
      pushFrame(frames, arr, [j, j + 1], Array.from({ length: i }, (_, idx) => idx), null, `Moved ${arr[j + 1]} right`);
      j -= 1;
    }

    arr[j + 1] = key;
    pushFrame(frames, arr, [j + 1], Array.from({ length: i + 1 }, (_, idx) => idx), null, `Insert ${key}`);
  }

  pushFrame(frames, arr, [], Array.from({ length: arr.length }, (_, idx) => idx), null, "Array sorted");
  return frames;
}

function quickSortFrames(input) {
  const arr = clone(input);
  const frames = [];
  const sorted = new Set();
  pushFrame(frames, arr, [], [], null, "Initial array");

  function partition(low, high) {
    const pivot = arr[high];
    let i = low;
    pushFrame(frames, arr, [], [...sorted], high, `Choose pivot ${pivot}`);

    for (let j = low; j < high; j += 1) {
      pushFrame(frames, arr, [j, high], [...sorted], high, `Compare ${arr[j]} with pivot ${pivot}`);
      if (arr[j] < pivot) {
        [arr[i], arr[j]] = [arr[j], arr[i]];
        pushFrame(frames, arr, [i, j], [...sorted], high, `Move ${arr[i]} before pivot`);
        i += 1;
      }
    }

    [arr[i], arr[high]] = [arr[high], arr[i]];
    sorted.add(i);
    pushFrame(frames, arr, [i], [...sorted], i, `Place pivot ${pivot} in final position`);
    return i;
  }

  function quickSort(low, high) {
    if (low > high) return;
    if (low === high) {
      sorted.add(low);
      pushFrame(frames, arr, [low], [...sorted], null, `${arr[low]} is already in position`);
      return;
    }

    const pivotIndex = partition(low, high);
    quickSort(low, pivotIndex - 1);
    quickSort(pivotIndex + 1, high);
  }

  quickSort(0, arr.length - 1);
  for (let i = 0; i < arr.length; i += 1) sorted.add(i);
  pushFrame(frames, arr, [], [...sorted], null, "Array sorted");
  return frames;
}

function mergeSortFrames(input) {
  const arr = clone(input);
  const frames = [];
  pushFrame(frames, arr, [], [], null, "Initial array");

  function merge(left, mid, right) {
    const leftPart = arr.slice(left, mid + 1);
    const rightPart = arr.slice(mid + 1, right + 1);
    let i = 0;
    let j = 0;
    let k = left;

    pushFrame(frames, arr, Array.from({ length: right - left + 1 }, (_, idx) => left + idx), [], null, `Merge subarrays [${left}..${mid}] and [${mid + 1}..${right}]`);

    while (i < leftPart.length && j < rightPart.length) {
      pushFrame(frames, arr, [k], [], null, `Compare ${leftPart[i]} and ${rightPart[j]}`);
      if (leftPart[i] <= rightPart[j]) {
        arr[k] = leftPart[i];
        pushFrame(frames, arr, [k], [], null, `Write ${leftPart[i]} at index ${k}`);
        i += 1;
      } else {
        arr[k] = rightPart[j];
        pushFrame(frames, arr, [k], [], null, `Write ${rightPart[j]} at index ${k}`);
        j += 1;
      }
      k += 1;
    }

    while (i < leftPart.length) {
      arr[k] = leftPart[i];
      pushFrame(frames, arr, [k], [], null, `Copy remaining ${leftPart[i]} at index ${k}`);
      i += 1;
      k += 1;
    }

    while (j < rightPart.length) {
      arr[k] = rightPart[j];
      pushFrame(frames, arr, [k], [], null, `Copy remaining ${rightPart[j]} at index ${k}`);
      j += 1;
      k += 1;
    }
  }

  function mergeSort(left, right) {
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);
    mergeSort(left, mid);
    mergeSort(mid + 1, right);
    merge(left, mid, right);
  }

  mergeSort(0, arr.length - 1);
  pushFrame(frames, arr, [], Array.from({ length: arr.length }, (_, idx) => idx), null, "Array sorted");
  return frames;
}

function heapSortFrames(input) {
  const arr = clone(input);
  const frames = [];
  const sorted = new Set();
  pushFrame(frames, arr, [], [], null, "Initial array");

  function heapify(n, i) {
    let largest = i;
    const left = 2 * i + 1;
    const right = 2 * i + 2;

    if (left < n) {
      pushFrame(frames, arr, [i, left], [...sorted], null, `Compare parent ${arr[i]} with left child ${arr[left]}`);
      if (arr[left] > arr[largest]) largest = left;
    }

    if (right < n) {
      pushFrame(frames, arr, [largest, right], [...sorted], null, `Compare current largest ${arr[largest]} with right child ${arr[right]}`);
      if (arr[right] > arr[largest]) largest = right;
    }

    if (largest !== i) {
      [arr[i], arr[largest]] = [arr[largest], arr[i]];
      pushFrame(frames, arr, [i, largest], [...sorted], null, `Swap ${arr[largest]} and ${arr[i]}`);
      heapify(n, largest);
    }
  }

  for (let i = Math.floor(arr.length / 2) - 1; i >= 0; i -= 1) {
    heapify(arr.length, i);
  }
  pushFrame(frames, arr, [], [...sorted], null, "Max heap built");

  for (let end = arr.length - 1; end > 0; end -= 1) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    sorted.add(end);
    pushFrame(frames, arr, [0, end], [...sorted], null, `Move max ${arr[end]} to final position`);
    heapify(end, 0);
  }

  sorted.add(0);
  pushFrame(frames, arr, [], [...sorted], null, "Array sorted");
  return frames;
}

function getFrames(algorithm, array) {
  switch (algorithm) {
    case "bubble":
      return bubbleSortFrames(array);
    case "insertion":
      return insertionSortFrames(array);
    case "quick":
      return quickSortFrames(array);
    case "merge":
      return mergeSortFrames(array);
    case "heap":
      return heapSortFrames(array);
    default:
      return [
        {
          array,
          active: [],
          sorted: [],
          pivot: null,
          note: "Unsupported algorithm",
        },
      ];
  }
}

export default function SortingVisualizerApp() {
  const [algorithm, setAlgorithm] = useState("bubble");
  const [compareAlgorithm, setCompareAlgorithm] = useState("quick");
  const [comparisonMode, setComparisonMode] = useState(false);
  const [size, setSize] = useState(24);
  const [speed, setSpeed] = useState(120);
  const [array, setArray] = useState(() => randomArray(24));
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef(null);

  const primaryFrames = useMemo(() => getFrames(algorithm, array), [algorithm, array]);
  const secondaryFrames = useMemo(() => getFrames(compareAlgorithm, array), [compareAlgorithm, array]);
  const frames = comparisonMode ? primaryFrames : primaryFrames;
  const current = primaryFrames[Math.min(stepIndex, primaryFrames.length - 1)] || primaryFrames[0];
  const compareCurrent = secondaryFrames[Math.min(stepIndex, secondaryFrames.length - 1)] || secondaryFrames[0];
  const totalSteps = comparisonMode ? Math.max(primaryFrames.length, secondaryFrames.length) : primaryFrames.length;

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [algorithm, compareAlgorithm, comparisonMode, array]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    if (stepIndex >= totalSteps - 1) {
      setIsPlaying(false);
      return undefined;
    }

    timerRef.current = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, totalSteps - 1));
    }, Math.max(20, 520 - speed));

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [isPlaying, stepIndex, totalSteps, speed]);

  const regenerate = () => {
    setArray(randomArray(size));
  };

  // const handleSizeChange = (next) => {
  //   const newSize = next[0];
  //   setSize(newSize);
  //   setArray(randomArray(newSize));
  // };

  const stepForward = () => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.min(prev + 1, totalSteps - 1));
  };

  const reset = () => {
    setIsPlaying(false);
    setStepIndex(0);
  };

  const renderBars = (frame, label) => {
    const maxValue = Math.max(...frame.array, 1);

    return (
      <Card className="rounded-2xl border-0 shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle>{label}</CardTitle>
            <Badge variant="secondary">{label === "Primary" ? ALGORITHMS[algorithm] : ALGORITHMS[compareAlgorithm]}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex h-[360px] items-end gap-1 rounded-2xl bg-white p-4">
            {frame.array.map((value, index) => {
              const isActive = frame.active.includes(index);
              const isSorted = frame.sorted.includes(index);
              const isPivot = frame.pivot === index;

              let barClass = "bg-slate-400";
              if (isSorted) barClass = "bg-emerald-500";
              if (isActive) barClass = "bg-amber-400";
              if (isPivot) barClass = "bg-fuchsia-500";

              return (
                <div key={`${label}-${index}-${value}-${stepIndex}`} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <motion.div
                    layout
                    initial={false}
                    animate={{ height: `${(value / maxValue) * 100}%` }}
                    transition={{ duration: 0.2 }}
                    className={`w-full rounded-t-xl ${barClass}`}
                    title={`Index ${index}: ${value}`}
                  />
                  <span className="text-[10px] text-slate-500 sm:text-xs">{value}</span>
                </div>
              );
            })}
          </div>
          <div className="rounded-2xl bg-slate-100 p-4 text-sm text-slate-700">
            {frame.note || "Ready to begin."}
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderComplexity = (selectedAlgorithm) => (
    <div className="space-y-3 text-sm text-slate-700">
      {selectedAlgorithm === "bubble" && (
        <>
          <div><span className="font-medium">Best:</span> O(n)</div>
          <div><span className="font-medium">Average:</span> O(n²)</div>
          <div><span className="font-medium">Worst:</span> O(n²)</div>
          <div><span className="font-medium">Space:</span> O(1)</div>
        </>
      )}
      {selectedAlgorithm === "insertion" && (
        <>
          <div><span className="font-medium">Best:</span> O(n)</div>
          <div><span className="font-medium">Average:</span> O(n²)</div>
          <div><span className="font-medium">Worst:</span> O(n²)</div>
          <div><span className="font-medium">Space:</span> O(1)</div>
        </>
      )}
      {selectedAlgorithm === "quick" && (
        <>
          <div><span className="font-medium">Best:</span> O(n log n)</div>
          <div><span className="font-medium">Average:</span> O(n log n)</div>
          <div><span className="font-medium">Worst:</span> O(n²)</div>
          <div><span className="font-medium">Space:</span> O(log n)</div>
        </>
      )}
      {selectedAlgorithm === "merge" && (
        <>
          <div><span className="font-medium">Best:</span> O(n log n)</div>
          <div><span className="font-medium">Average:</span> O(n log n)</div>
          <div><span className="font-medium">Worst:</span> O(n log n)</div>
          <div><span className="font-medium">Space:</span> O(n)</div>
        </>
      )}
      {selectedAlgorithm === "heap" && (
        <>
          <div><span className="font-medium">Best:</span> O(n log n)</div>
          <div><span className="font-medium">Average:</span> O(n log n)</div>
          <div><span className="font-medium">Worst:</span> O(n log n)</div>
          <div><span className="font-medium">Space:</span> O(1)</div>
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Sorting Algorithm Visualizer</h1>
            <p className="mt-1 text-lg text-slate-600">
              Watch how Bubble Sort, Insertion Sort, Quicksort, Merge Sort, and Heap Sort transform the same array step by step.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{comparisonMode ? "Comparison Mode" : ALGORITHMS[algorithm]}</Badge>
            <Badge variant="outline">{totalSteps} steps</Badge>
            <Badge variant="outline">Step {Math.min(stepIndex + 1, totalSteps)} / {totalSteps}</Badge>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader>
              <CardTitle>Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Mode</span>
                  <Button variant={comparisonMode ? "default" : "outline"} className="rounded-2xl" onClick={() => setComparisonMode((prev) => !prev)}>
                    {comparisonMode ? "Side-by-side On" : "Side-by-side Off"}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium">Primary Algorithm</div>
                <Select value={algorithm} onValueChange={setAlgorithm}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select an algorithm" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bubble">Bubble Sort</SelectItem>
                    <SelectItem value="insertion">Insertion Sort</SelectItem>
                    <SelectItem value="quick">Quicksort</SelectItem>
                    <SelectItem value="merge">Merge Sort</SelectItem>
                    <SelectItem value="heap">Heap Sort</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {comparisonMode && (
                <div className="space-y-2">
                  <div className="text-sm font-medium">Comparison Algorithm</div>
                  <Select value={compareAlgorithm} onValueChange={setCompareAlgorithm}>
                    <SelectTrigger className="rounded-xl">
                      <SelectValue placeholder="Select comparison algorithm" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bubble">Bubble Sort</SelectItem>
                      <SelectItem value="insertion">Insertion Sort</SelectItem>
                      <SelectItem value="quick">Quicksort</SelectItem>
                      <SelectItem value="merge">Merge Sort</SelectItem>
                      <SelectItem value="heap">Heap Sort</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Array Size</span>
                  <span className="text-slate-500">{size}</span>
                </div>
                <input
                  type="range"
                  min="8"
                  max="60"
                  step="1"
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  onMouseUp={() => {
                    setArray(randomArray(size));
                    setStepIndex(0);
                    setIsPlaying(false);
                  }}
                  onTouchEnd={() => {
                    setArray(randomArray(size));
                    setStepIndex(0);
                    setIsPlaying(false);
                  }}
                  className="w-full accent-black cursor-pointer"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Animation Speed</span>
                  <span className="text-slate-500">{speed}</span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="500"
                  step="10"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  className="w-full accent-black cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button className="rounded-2xl" onClick={() => setIsPlaying((prev) => !prev)}>
                  {isPlaying ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
                  {isPlaying ? "Pause" : "Play"}
                </Button>
                <Button variant="secondary" className="rounded-2xl" onClick={stepForward}>
                  <StepForward className="mr-2 h-4 w-4" />
                  Step
                </Button>
                <Button variant="outline" className="rounded-2xl" onClick={reset}>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Reset
                </Button>
                <Button variant="outline" className="rounded-2xl" onClick={regenerate}>
                  <Shuffle className="mr-2 h-4 w-4" />
                  Shuffle
                </Button>
              </div>

              <div className="rounded-2xl bg-slate-100 p-4 text-sm text-slate-700">
                <div className="mb-2 font-medium">What the colors mean</div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-slate-400" /> Unchecked</div>
                  <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-amber-400" /> Active comparison</div>
                  <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-emerald-500" /> Sorted / final position</div>
                  <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-fuchsia-500" /> Pivot (quicksort)</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            {comparisonMode ? (
              <div className="grid gap-6 xl:grid-cols-2">
                {renderBars(current, "Primary")}
                {renderBars(compareCurrent, "Comparison")}
              </div>
            ) : (
              renderBars(current, "Primary")
            )}

            <Card className="rounded-2xl border-0 shadow-sm">
              <CardHeader>
                <CardTitle>Timeline</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <input
                  type="range"
                  min="0"
                  max={Math.max(totalSteps - 1, 0)}
                  step="1"
                  value={stepIndex}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setStepIndex(Number(e.target.value));
                  }}
                  className="w-full accent-black cursor-pointer"
                />
              </CardContent>
            </Card>

            <div className={`grid gap-6 ${comparisonMode ? "xl:grid-cols-2" : "xl:grid-cols-1"}`}>
              <Card className="rounded-2xl border-0 shadow-sm">
                <CardHeader>
                  <CardTitle>{comparisonMode ? `${ALGORITHMS[algorithm]} Complexity` : "Complexity"}</CardTitle>
                </CardHeader>
                <CardContent>
                  {renderComplexity(algorithm)}
                </CardContent>
              </Card>

              {comparisonMode && (
                <Card className="rounded-2xl border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle>{ALGORITHMS[compareAlgorithm]} Complexity</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {renderComplexity(compareAlgorithm)}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
