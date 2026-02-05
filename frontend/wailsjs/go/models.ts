export namespace main {
	
	export class GetLogEntry {
	    hash: string;
	    msg: string;
	    author: string;
	    date: string;
	
	    static createFrom(source: any = {}) {
	        return new GetLogEntry(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.hash = source["hash"];
	        this.msg = source["msg"];
	        this.author = source["author"];
	        this.date = source["date"];
	    }
	}
	export class GitStatusItem {
	    path: string;
	    status: string;
	    staged: boolean;
	
	    static createFrom(source: any = {}) {
	        return new GitStatusItem(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.path = source["path"];
	        this.status = source["status"];
	        this.staged = source["staged"];
	    }
	}
	export class GitStatus {
	    branch: string;
	    changedFiles: GitStatusItem[];
	    error?: string;
	
	    static createFrom(source: any = {}) {
	        return new GitStatus(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.branch = source["branch"];
	        this.changedFiles = this.convertValues(source["changedFiles"], GitStatusItem);
	        this.error = source["error"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	export class GraphCommit {
	    hash: string;
	    shortHash: string;
	    msg: string;
	    author: string;
	    date: string;
	    parents: string[];
	    branch?: string;
	    isHead: boolean;
	
	    static createFrom(source: any = {}) {
	        return new GraphCommit(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.hash = source["hash"];
	        this.shortHash = source["shortHash"];
	        this.msg = source["msg"];
	        this.author = source["author"];
	        this.date = source["date"];
	        this.parents = source["parents"];
	        this.branch = source["branch"];
	        this.isHead = source["isHead"];
	    }
	}
	export class GraphData {
	    commits: GraphCommit[];
	    branches: string[];
	
	    static createFrom(source: any = {}) {
	        return new GraphData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.commits = this.convertValues(source["commits"], GraphCommit);
	        this.branches = source["branches"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}

}

