# CLI

`nexrender-cli` renders a single job on the machine it runs on. It needs Adobe After Effects installed on that machine (Windows or macOS), and it never opens the After Effects window: it renders through `aerender`.

> This is not the Nexrender Cloud CLI. The Cloud CLI is named `nexrender` and sends jobs to the hosted [Nexrender Cloud](https://www.nexrender.com/products/cloud?utm_source=nexrender-oss&utm_medium=package-readme&utm_campaign=oss-to-cloud&utm_content=nexrender-cli) API, so no local After Effects is needed: [nexrender/nexrender-cli](https://github.com/nexrender/nexrender-cli).

## Installation

Download a binary from the [releases](https://github.com/inlife/nexrender/releases) section, or install it with npm:

```sh
npm i -g @nexrender/cli
```

The npm version doesn't include the optional action packages. Install the ones your jobs use:

```sh
npm i -g @nexrender/action-copy @nexrender/action-encode
```

## Usage

Pass the job as a JSON string:

```sh
nexrender-cli '{"template":{"src":"file:///home/documents/myproject.aep","composition":"main"}}'
```

Or as a file:

```sh
nexrender-cli --file myjob.json
```

Pass options to the renderer, for example a custom `aerender` path and work folder:

```sh
nexrender-cli --file myjob.json \
    --binary "/Applications/Adobe After Effects 2024/aerender" \
    --workpath /Users/myname/.nexrender/ \
    --skip-cleanup
```

See the [job format](https://github.com/inlife/nexrender#job) in the main readme.

## Options

* `-f, --file` - path to a JSON file with the job, instead of passing JSON as an argument
* `-b, --binary` - path to the `aerender` binary; found automatically when omitted
* `-w, --workpath` - working directory; defaults to the `nexrender` folder in the OS temp folder
* `-m, --wsl-map` - drive letter of your WSL mapping in Windows
* `-c, --cleanup` - remove all temporary data created by nexrender
* `--skip-cleanup` - keep the temporary data after rendering
* `--skip-render` - skip rendering, for example to only run scripts
* `--stop-on-error` - stop on a processing or rendering error
* `--cache`, `--cache-path` - cache assets downloaded over HTTP
* `--multi-frames`, `--multi-frames-cpu` - use After Effects Multi-Frame Rendering
* `--max-memory-percent`, `--image-cache-percent`, `--reuse` - passed to `aerender`
* `--max-render-timeout` - abort a render that takes longer than this many seconds
* `--aerender-parameter`, `--ae` - forward a parameter to `aerender`, for example `--ae 'close SAVE_CHANGES'`
* `--no-license` - don't create the `ae_render_only_node.txt` file
* `--no-analytics` - turn off the anonymous analytics described in the main readme
* `--force-patch` - reinstall the `commandLineRenderer.jsx` patch
* `--debug` - print the `aerender` command and other debug output

Run `nexrender-cli --help` for the full list.
