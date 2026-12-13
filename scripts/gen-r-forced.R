# Reads off R which formals of a function every call that returns evaluates, if they are given, for scripts/gen-r-forced.ts.
# Takes "package<TAB>name" lines on stdin and writes "package<TAB>name<TAB>formals<TAB>whether it dispatches" lines.
# It is a must-analysis over the code of the closures: what it cannot follow counts as not evaluated, and what never returns proves nothing.
# `...` is what it takes whatever its name, `..` what it takes without one, as a name may be that of a formal the `...` is handed on to.
# `..1` is the first argument when `...` takes it, which is what a generic without another formal before it dispatches on.
# A generic evaluates no more than what it dispatches on, as a method may ignore the rest.
All <- NULL # the state of code that is never reached: everything holds
st <- function(forced = character(), rebound = character()) list(forced = forced, rebound = rebound)
join <- function(a, b) if(is.null(a)) b else if(is.null(b)) a else st(intersect(a$forced, b$forced), union(a$rebound, b$rebound))
Quoting <- c("quote", "substitute", "missing", "bquote", "~", "expression", "on.exit", "function", "match.call", "sys.call", "alist", "Recall", "tryCatch", "try", "nargs", "NextMethod", "callNextMethod", "callGeneric")
Raising <- c("stop", "q", "quit", ".Defunct", "abort", "cli_abort", "stop_")
InternalSpecials <- c("lapply", "eapply", "Recall", "mapply")
# the primitives that evaluate their arguments themselves, with what they evaluate of them whatever the method
Specials <- list(rep = "x", round = c("x", "digits"), signif = c("x", "digits"), log = c("x", "base"), switch = "EXPR", UseMethod = "generic", `return` = "value", forceAndCall = c("n", "FUN"))
memo <- new.env(); busy <- new.env(); dispatching <- new.env(); running <- character()
# what the analysis cannot see: code handed on unevaluated and run by the call, messages put together on every way but that of a condition object
Checked <- list(
  base = list(stopifnot = "...", stop = "...", warning = "...", message = "...", packageStartupMessage = "...", tryCatch = "expr", try = "expr", local = "expr", evalq = "expr",
    trimws = "x", saveRDS = "object", system = "command", dget = "file", ls = "name", objects = "name", match.call = "definition"),
  stats = list(sd = "na.rm"),
  utils = list(write.csv = "x", write.csv2 = "x", capture.output = "..", packageVersion = "pkg", packageDescription = "pkg", download.file = "url", select.list = "choices"),
  grDevices = list(palette = "value"),
  graphics = list(abline = c("a", "b", "h", "v", "untf"), matplot = "x", matlines = "x", matpoints = "x", plot.default = "x", polygon = "x", polypath = "x", xspline = "x", symbols = "x", smoothScatter = "x")
)
CheckedAt <- new.env(); for(p in names(Checked)) for(n in names(Checked[[p]])) assign(rlang::obj_address(get(n, asNamespace(p))), Checked[[p]][[n]], envir = CheckedAt)
lookup <- function(head, env) {
  if(is.name(head)) return(tryCatch(get(as.character(head), envir = env, mode = "function"), error = function(e) NULL))
  if(is.call(head) && length(head) == 3 && as.character(head[[1]])[1] %in% c("::", ":::")) return(tryCatch(get(as.character(head[[3]]), envir = asNamespace(as.character(head[[2]])), mode = "function"), error = function(e) NULL))
  NULL
}
keyOf <- rlang::obj_address
forcedOf <- function(f) {
  if(is.primitive(f)) return(if(typeof(f) == "builtin") names(formals(args(f))) else character())
  key <- keyOf(f)
  if(!is.null(memo[[key]])) return(memo[[key]]$v)
  # a function calling itself hands on what it evaluates itself, which starts out as everything and is corrected until it holds
  if(!is.null(busy[[key]])) return(if(identical(running[length(running)], key)) busy[[key]] else character())
  running <<- c(running, key); on.exit({ running <<- running[-length(running)]; rm(list = key, envir = busy) })
  v <- names(formals(f))
  repeat { assign(key, v, envir = busy); was <- v; v <- evaluatedBy(f, key); if(setequal(v, was)) break }
  if(!is.primitive(f)) v <- union(v, CheckedAt[[key]])
  assign(key, list(v = v, f = f), envir = memo) # held, so that no other function gets its address
  v
}
evaluatedBy <- function(f, key) {
  fm <- names(formals(f)); exits <- list(); env <- environment(f); leave <- function(s) exits[[length(exits) + 1]] <<- list(s)
  locals <- character()
  dispatchedOn <- function(s) if(length(fm) == 0) s else if(fm[1] != "...") ev(as.name(fm[1]), s) else { if(!is.null(s)) s$forced <- union(s$forced, "..1"); s }
  ev <- function(e, s) {
    if(is.null(s) || missing(e)) return(s)
    if(is.name(e)) { n <- as.character(e); if(n %in% fm && !(n %in% s$rebound)) s$forced <- union(s$forced, n); return(s) }
    if(!is.call(e)) return(s)
    h <- e[[1]]; n <- if(is.name(h)) as.character(h) else if(is.call(h) && as.character(h[[1]])[1] %in% c("::", ":::")) as.character(h[[3]]) else ""
    seqs <- function(es, s) { for(i in seq_along(es)) s <- ev(es[[i]], s); s }
    if(n == "{" || n == "(") return(seqs(as.list(e)[-1], s))
    if(n == "if") {
      # asked for a formal that is given, a branch for when it is missing does not run
      given <- function(c) if(!is.call(c)) character() else if(identical(c[[1]], as.name("missing"))) as.character(c[[2]]) else if(identical(c[[1]], as.name("&&"))) union(given(c[[2]]), given(c[[3]])) else if(identical(c[[1]], as.name("("))) given(c[[2]]) else character()
      unless <- function(p, s) { if(!is.null(s)) { s$forced <- union(s$forced, intersect(p, fm)); s$rebound <- setdiff(s$rebound, setdiff(p, before)) }; s }
      negated <- is.call(e[[2]]) && identical(e[[2]][[1]], as.name("!")); before <- s$rebound
      s <- ev(e[[2]], s); yes <- ev(e[[3]], s); no <- if(length(e) > 3) ev(e[[4]], s) else s
      return(if(negated) join(yes, unless(given(e[[2]][[2]]), no)) else join(unless(given(e[[2]]), yes), no))
    }
    if(n == "for") { s <- ev(e[[3]], s); v <- as.character(e[[2]]); locals <<- c(locals, v); if(!is.null(s)) s$rebound <- union(s$rebound, v); b <- ev(e[[4]], s); if(!is.null(b)) s$rebound <- union(s$rebound, b$rebound); return(s) }
    if(n == "while") { s <- ev(e[[2]], s); b <- ev(e[[3]], s); if(!is.null(b) && !is.null(s)) s$rebound <- union(s$rebound, b$rebound); return(s) }
    if(n == "repeat") { b <- ev(e[[2]], s); if(!is.null(b)) s$rebound <- union(s$rebound, b$rebound); return(s) }
    if(n %in% c("break", "next")) return(s)
    if(n == "return") { leave(if(length(e) > 1) ev(e[[2]], s) else s); return(All) }
    if(n %in% c("&&", "||", "%||%")) { s <- ev(e[[2]], s); ev(e[[3]], s); return(s) }
    if(n == "switch") { a <- as.list(e)[-1]; s <- ev(a[[1]], s); outs <- s; for(i in seq_along(a)[-1]) { o <- ev(a[[i]], s); if(!is.null(o) && !is.null(outs)) outs$rebound <- union(outs$rebound, o$rebound) }; return(outs) }
    if(n %in% c("<-", "=", "<<-")) {
      s <- ev(e[[3]], s); t <- e[[2]]; if(is.null(s)) return(s)
      while(is.call(t)) { if(length(t) > 2 && typeof(tryCatch(get(paste0(as.character(t[[1]])[1], "<-"), envir = env, mode = "function"), error = function(e) sum)) == "builtin") s <- seqs(as.list(t)[-(1:2)], s); t <- t[[2]]; if(!is.call(t)) s <- ev(t, s) }
      if(n != "<<-") { v <- as.character(t); locals <<- c(locals, v); s$rebound <- union(s$rebound, v) }
      return(s)
    }
    if(n %in% Quoting) return(s)
    if(n %in% Raising) return(All)
    if(n == "UseMethod") { assign(key, TRUE, envir = dispatching); leave(if(length(e) > 2) ev(e[[3]], s) else dispatchedOn(s)); return(All) }
    if(n == "standardGeneric") { assign(key, TRUE, envir = dispatching); leave(dispatchedOn(s)); return(All) }
    if(n == ".Internal") { i <- e[[2]]; a <- as.list(i)[-1]; return(if(as.character(i[[1]]) %in% InternalSpecials) (if(length(a)) ev(a[[1]], s) else s) else seqs(a, s)) }
    if(n %in% c("[", "[[", "$", "@", "rep", "log", "round", "signif")) return(ev(e[[2]], s))
    if(n %in% fm || n %in% locals) return(ev(h, s))
    if(n == "") return(ev(h, s))
    g <- lookup(h, env)
    if(is.null(g)) return(s)
    a <- as.list(e)[-1]
    if(typeof(g) == "builtin") return(seqs(a, s))
    if(typeof(g) == "special") return(s)
    gf <- forcedOf(g); gm <- names(formals(g))
    dots <- which(vapply(seq_along(a), function(i) identical(a[[i]], as.name("...")), NA))
    nm <- if(is.null(names(a))) rep("", length(a)) else names(a)
    idx <- a; for(i in seq_along(a)) idx[[i]] <- i
    m <- tryCatch(as.list(match.call(g, as.call(c(list(as.name("g")), idx[setdiff(seq_along(a), dots)])), expand.dots = FALSE))[-1], error = function(e) NULL)
    if(is.null(m)) return(s)
    bound <- character()
    for(p in names(m)) for(i in unlist(m[[p]])) { bound <- c(bound, p)
      if(p %in% gf && (length(dots) == 0 || i < dots[1] || nzchar(nm[i]))) s <- ev(a[[i]], s) }
    if(length(dots) && any(c("...", "..") %in% gf)) {
      rest <- setdiff(gm, c(bound, "..."))
      if("..." %in% gf && all(rest %in% gf)) s <- ev(as.name("..."), s)
      else if(all(intersect(rest, gm[seq_len(match("...", gm))]) %in% gf) && "..." %in% fm && !is.null(s)) s$forced <- union(s$forced, "..")
    }
    s
  }
  last <- ev(body(f), st()); leave(last)
  out <- All; for(x in exits) out <- join(out, x[[1]])
  if(is.null(out)) character() else intersect(c(fm, "..", "..1"), out$forced)
}
quiet <- function(e) suppressMessages(suppressWarnings(e))
versions <- character()
for(l in readLines(file("stdin"))) {
  p <- strsplit(l, "\t")[[1]]
  if(is.na(versions[p[1]])) {
    versions[p[1]] <- if(quiet(requireNamespace(p[1], quietly = TRUE))) as.character(packageVersion(p[1])) else ""
    if(nzchar(versions[p[1]]) && !identical(packageDescription(p[1])$Priority, "base")) cat("@", p[1], versions[p[1]], "\n", sep = "\t")
  }
  if(!nzchar(versions[p[1]]) || p[2] %in% c("NextMethod", "callNextMethod")) next
  f <- tryCatch(getExportedValue(p[1], p[2]), error = function(e) NULL)
  if(!is.function(f)) next
  special <- typeof(f) == "special"
  if(special && is.null(Specials[[p[2]]])) next
  v <- if(special) Specials[[p[2]]] else quiet(forcedOf(f))
  cat(p[1], p[2], paste(v, collapse = ","), special || (!is.primitive(f) && exists(keyOf(f), dispatching, inherits = FALSE)), "\n", sep = "\t")
}
