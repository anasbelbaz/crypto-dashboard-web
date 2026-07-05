<script>
  import { usd } from './format.js';

  // points: number[] price series (oldest → newest); color: series hue.
  let { points = [], color = '#2a78d6', spanDays = 7 } = $props();

  // Chart geometry is in a 0..100 viewBox; the stroke is non-scaling so it
  // stays a crisp 2px however the SVG is stretched by CSS.
  const PAD_Y = 6; // vertical breathing room, in viewBox units

  let min = $derived(points.length ? Math.min(...points) : 0);
  let max = $derived(points.length ? Math.max(...points) : 1);
  let range = $derived(max - min || 1);

  function x(i) {
    return points.length > 1 ? (i / (points.length - 1)) * 100 : 0;
  }
  function y(v) {
    return PAD_Y + (1 - (v - min) / range) * (100 - 2 * PAD_Y);
  }

  let linePath = $derived(
    points.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(2)},${y(v).toFixed(2)}`).join(' ')
  );
  let areaPath = $derived(
    points.length ? `${linePath} L100,100 L0,100 Z` : ''
  );

  // Hover state — mapped from pixel coords of the wrapper.
  let wrapEl = $state(null);
  let hoverIdx = $state(null);

  function onMove(e) {
    if (!wrapEl || points.length < 2) return;
    const r = wrapEl.getBoundingClientRect();
    const fx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    hoverIdx = Math.round(fx * (points.length - 1));
  }
  function onLeave() {
    hoverIdx = null;
  }

  let uid = $derived('g' + color.replace('#', ''));

  function agoLabel(idx) {
    const fromNow = ((points.length - 1 - idx) / (points.length - 1)) * spanDays;
    if (fromNow < 1 / 24) return 'now';
    if (fromNow < 1) return `${Math.round(fromNow * 24)}h ago`;
    return `${fromNow.toFixed(1)}d ago`;
  }
</script>

<div
  class="chart"
  bind:this={wrapEl}
  onpointermove={onMove}
  onpointerleave={onLeave}
  role="img"
  aria-label={`${spanDays}-day price line, latest ${usd(points.at(-1))}`}
>
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color={color} stop-opacity="0.28" />
        <stop offset="100%" stop-color={color} stop-opacity="0" />
      </linearGradient>
    </defs>
    {#if points.length}
      <path d={areaPath} fill={`url(#${uid})`} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        stroke-width="2"
        stroke-linejoin="round"
        stroke-linecap="round"
        vector-effect="non-scaling-stroke"
      />
    {/if}
  </svg>

  <!-- End-of-line marker at the latest price. -->
  {#if points.length}
    <span
      class="dot latest"
      style={`left:${x(points.length - 1)}%; top:${y(points.at(-1))}%; --c:${color}`}
    ></span>
  {/if}

  <!-- Hover crosshair + dot + tooltip. -->
  {#if hoverIdx != null && points.length}
    <span class="crosshair" style={`left:${x(hoverIdx)}%`}></span>
    <span
      class="dot hover"
      style={`left:${x(hoverIdx)}%; top:${y(points[hoverIdx])}%; --c:${color}`}
    ></span>
    <div
      class="tooltip mono"
      class:flip={x(hoverIdx) > 60}
      style={`left:${x(hoverIdx)}%`}
    >
      <strong>{usd(points[hoverIdx])}</strong>
      <span class="ago">{agoLabel(hoverIdx)}</span>
    </div>
  {/if}
</div>

<style>
  .chart {
    position: relative;
    width: 100%;
    height: 96px;
    touch-action: none;
  }
  svg {
    width: 100%;
    height: 100%;
    display: block;
    overflow: visible;
  }
  .dot {
    position: absolute;
    width: 8px;
    height: 8px;
    margin: -4px 0 0 -4px;
    border-radius: 50%;
    background: var(--c);
    box-shadow: 0 0 0 2px var(--surface-1);
    pointer-events: none;
  }
  .dot.latest {
    animation: pulse 2s ease-out infinite;
  }
  @keyframes pulse {
    0% {
      box-shadow: 0 0 0 2px var(--surface-1), 0 0 0 2px color-mix(in srgb, var(--c) 60%, transparent);
    }
    100% {
      box-shadow: 0 0 0 2px var(--surface-1), 0 0 0 10px transparent;
    }
  }
  .crosshair {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 1px;
    margin-left: -0.5px;
    background: var(--text-muted);
    opacity: 0.5;
    pointer-events: none;
  }
  .tooltip {
    position: absolute;
    top: -6px;
    transform: translate(-50%, -100%);
    background: var(--text-primary);
    color: var(--surface-1);
    padding: 4px 8px;
    border-radius: 6px;
    font-size: 12px;
    line-height: 1.3;
    white-space: nowrap;
    pointer-events: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    z-index: 2;
  }
  .tooltip.flip {
    transform: translate(-90%, -100%);
  }
  .tooltip .ago {
    opacity: 0.7;
    font-size: 11px;
  }
</style>
