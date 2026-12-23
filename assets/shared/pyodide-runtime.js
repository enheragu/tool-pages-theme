/*
 * PyodideRuntime – Python in the browser, in one or more workers, so that the page never freezes. Needs
 * `with_pyodide_runtime: true`.
 *
 *   const python = PyodideRuntime.create({
 *     packages: ['numpy'],                 // of Pyodide
 *     install: ['opencv-python'],          // of PyPI (optional)
 *     files: { 'my/module.py': source },   // written before the code runs (optional)
 *     pythonCode: source,                  // runs once, and defines the functions, or imports them from those files
 *     workers: 2,                          // one by default. Each one is a whole Python, with some 200 MB
 *   });
 *   await python.ready();                  // loads it all. ready(3) wants three workers, and starts those that are missing
 *   const result = await python.call('combine', payload, { transfer: [buffer], onProgress: (value) => { … } });
 *   await python.loadPackages(['scipy']);  // more packages later, only once each
 *   await python.install(['curvelets']);
 *   python.isReady();                      // whether it has loaded, without waiting
 *   await PyodideRuntime.read('py/x.py')   // text of a Python file of the page, of the same build as the page
 *   python.terminate();                    // stops everything: what was running is rejected, and the next call starts again
 *
 * If it cannot load, as without connection, the error of ready() has `isLoadError`, and the next try starts from scratch.
 *
 * call() runs `combine(payload)`; 'module.combine' works too. A string arrives in Python as it is, and an object needs
 * payload.to_py(), with np.asarray for its typed arrays. A dict comes back as an object, with its bytes as Uint8Array.
 * onProgress gets what Python says on its way with `from js import report_progress`.
 */
(function () {
  if (window.PyodideRuntime) return;

  var PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.27.0/full/pyodide.js';

  // ?v=<build> of this script. The browser may keep a file for ten minutes, so each build asks for its own.
  var BUILD = new URL(document.currentScript.src).search;

  function read(path) {
    return fetch(new URL(path + BUILD, document.baseURI)).then(function (response) {
      if (!response.ok) throw new Error(path + ': ' + response.status);
      return response.text();
    });
  }

  // The program of a worker. It is written into it as text, so it cannot use anything from out of this function.
  function workerMain(address) {
    var python = null;
    var run = null;        // (name of a function, payload) → what it returns
    var loaded = {};
    var running = null;    // id of the call that is running
    var queue = Promise.resolve();

    self.report_progress = function (value) { postMessage({ type: 'progress', id: running, value: value }); };

    async function once(names, load) {
      for (var name of names) {
        if (!loaded[name]) await load(name);
        loaded[name] = true;
      }
    }

    function addPackages(names) {
      return once(names, function (name) { return python.loadPackage(name); });
    }

    function install(names) {
      return once(names, async function (name) {
        await python.loadPackage('micropip');
        await python.pyimport('micropip').install(name);
      });
    }

    function writeFiles(files) {
      Object.keys(files).forEach(function (path) {
        path.split('/').slice(0, -1).reduce(function (folder, name) {
          try { python.FS.mkdir(folder + name); } catch (error) { /* it was there */ }
          return folder + name + '/';
        }, '');
        python.FS.writeFile(path, files[path]);
      });
      python.runPython('import importlib; importlib.invalidate_caches()');
    }

    async function load(message) {
      importScripts(address);
      python = await loadPyodide();
      await python.loadPackage(message.packages);
      message.packages.forEach(function (name) { loaded[name] = true; });
      await install(message.install);
      writeFiles(message.files);
      python.runPython(message.pythonCode);
      run = python.runPython('lambda name, payload: eval(name)(payload)');
    }

    function call(message) {
      running = message.id;
      var result = run(message.name, message.payload);
      if (!result || typeof result.toJs !== 'function') return result;
      var copy = result.toJs({ dict_converter: Object.fromEntries });
      result.destroy();
      return copy;
    }

    // The bytes of a result go back without another copy.
    function buffersOf(value) {
      if (!value || typeof value !== 'object') return [];
      if (value.buffer instanceof ArrayBuffer) return [value.buffer];
      return Object.values(value).flatMap(buffersOf);
    }

    async function answer(message) {
      try {
        var result;
        if (message.type === 'load') await load(message);
        else if (message.type === 'packages') await addPackages(message.names);
        else if (message.type === 'install') await install(message.names);
        else result = call(message);
        postMessage({ type: 'result', id: message.id, result: result }, Array.from(new Set(buffersOf(result))));
      } catch (error) {
        postMessage({ type: 'error', id: message.id, error: String(error) });
      }
    }

    onmessage = function (event) {
      queue = queue.then(function () { return answer(event.data); });
    };
  }

  function create(options) {
    var libraries = { packages: (options.packages || []).slice(), install: (options.install || []).slice() };
    var workers = [];    // { worker, ready, isReady }, also while they load
    var calls = {};      // what waits for an answer: id → { slot, resolve, reject, onProgress }
    var lastId = 0;
    var turn = 0;

    function ask(slot, message, onProgress, transfer) {
      return new Promise(function (resolve, reject) {
        lastId += 1;
        calls[lastId] = { slot: slot, resolve: resolve, reject: reject, onProgress: onProgress };
        slot.worker.postMessage(Object.assign({ id: lastId }, message), transfer || []);
      });
    }

    function rejectCalls(message, slot) {
      Object.keys(calls).forEach(function (id) {
        var call = calls[id];
        if (slot && call.slot !== slot) return;
        delete calls[id];
        call.reject(new Error(message));
      });
    }

    function start() {
      var address = URL.createObjectURL(new Blob(['(' + workerMain + ')(' + JSON.stringify(PYODIDE) + ')'], { type: 'text/javascript' }));
      var slot = { worker: new Worker(address), isReady: false };
      URL.revokeObjectURL(address);
      slot.worker.onmessage = function (event) {
        var message = event.data;
        var call = calls[message.id];
        if (!call) return;
        if (message.type === 'progress') {
          if (call.onProgress) call.onProgress(message.value);
          return;
        }
        delete calls[message.id];
        if (message.type === 'error') call.reject(new Error(message.error));
        else call.resolve(message.result);
      };
      // A worker that breaks, as without memory, does not answer any more: the next call starts another one.
      slot.worker.onerror = function (event) {
        slot.worker.terminate();
        workers = workers.filter(function (other) { return other !== slot; });
        rejectCalls('The Python worker stopped: ' + (event.message || ''), slot);
      };
      slot.ready = ask(slot, Object.assign({
        type: 'load',
        files: options.files || {},
        pythonCode: options.pythonCode || '',
      }, libraries)).then(function () { slot.isReady = true; });
      return slot;
    }

    function ready(count) {
      var wanted = count || options.workers || 1;
      while (workers.length < wanted) workers.push(start());
      var first = workers.slice(0, wanted);
      return Promise.all(first.map(function (slot) { return slot.ready; })).then(function () {}, function (error) {
        if (workers[0] === first[0]) terminate();
        error.isLoadError = true;
        throw error;
      });
    }

    // The calls go to the workers in turn, and those of the same worker wait for each other.
    function call(name, payload, callOptions) {
      var given = callOptions || {};
      return ready().then(function () {
        if (!workers.length) throw new Error('Stopped');
        turn += 1;
        var slot = workers[turn % workers.length];
        return slot.ready.then(function () {
          return ask(slot, { type: 'call', name: name, payload: payload }, given.onProgress, given.transfer);
        });
      });
    }

    // More libraries for the workers that run and, once they have arrived, for those that start later.
    function add(type, names) {
      return ready().then(function () {
        return Promise.all(workers.map(function (slot) { return ask(slot, { type: type, names: names }); }));
      }).then(function () {
        libraries[type] = Array.from(new Set(libraries[type].concat(names)));
      });
    }

    function terminate() {
      workers.forEach(function (slot) { slot.worker.terminate(); });
      workers = [];
      rejectCalls('Stopped');
    }

    return {
      ready: ready,
      isReady: function () { return workers.length > 0 && workers.every(function (slot) { return slot.isReady; }); },
      call: call,
      loadPackages: function (names) { return add('packages', names); },
      install: function (names) { return add('install', names); },
      terminate: terminate,
    };
  }

  window.PyodideRuntime = { create: create, read: read };
})();
