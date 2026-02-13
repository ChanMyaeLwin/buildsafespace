<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Build Safe Space</title>
    
    <link rel="manifest" href="/manifest.webmanifest">
    
    @if (file_exists(public_path('.vite/manifest.json')) || file_exists(public_path('build/manifest.json')))
        @php
            $manifestPath = public_path('.vite/manifest.json');
            if (!file_exists($manifestPath)) {
                $manifestPath = public_path('build/manifest.json');
            }
            $manifest = json_decode(file_get_contents($manifestPath), true);
        @endphp
        
        {{-- Load CSS from manifest --}}
        @foreach($manifest as $key => $entry)
            @if(isset($entry['css']))
                @foreach($entry['css'] as $css)
                    <link rel="stylesheet" href="/{{ $css }}">
                @endforeach
            @endif
        @endforeach

        {{-- Load JS Entry Point --}}
        {{-- We assume the main entry point is index.html or src/main.jsx depending on Vite config --}}
        @if(isset($manifest['index.html']['file']))
            <script type="module" src="/{{ $manifest['index.html']['file'] }}"></script>
        @elseif(isset($manifest['src/main.jsx']['file']))
             <script type="module" src="/{{ $manifest['src/main.jsx']['file'] }}"></script>
        @endif
    @else
        <!-- Development Mode -->
        <script type="module">
            import RefreshRuntime from 'http://localhost:5173/@@react-refresh'
            RefreshRuntime.injectIntoGlobalHook(window)
            window.$RefreshReg$ = () => {}
            window.$RefreshSig$ = () => (type) => type
            window.__vite_plugin_react_preamble_installed__ = true
        </script>
        <script type="module" src="http://localhost:5173/@@vite/client"></script>
        <script type="module" src="http://localhost:5173/src/main.jsx"></script>
    @endif
</head>
<body>
    <div id="root"></div>
</body>
</html>
