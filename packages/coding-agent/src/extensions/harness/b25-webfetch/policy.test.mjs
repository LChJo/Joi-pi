// Address classification is pure: no name resolution or network access in this suite.
import assert from "node:assert/strict";
import { test } from "node:test";
import { isPublicAddress, parsePublicUrl, redirectTarget } from "./policy.ts";

test("permits only globally routable IPv4 candidates", () => {
	for (const address of ["8.8.8.8", "1.1.1.1", "93.184.216.34"]) assert.equal(isPublicAddress(address), true);
	for (const address of [
		"0.0.0.0", "10.0.0.1", "100.64.0.1", "127.0.0.1", "169.254.1.1", "172.16.0.1", "172.31.255.255",
		"192.0.0.1", "192.0.2.1", "192.88.99.1", "192.168.0.1", "198.18.0.1", "198.51.100.1", "203.0.113.1",
		"224.0.0.1", "240.0.0.1", "255.255.255.255", "::", "::1", "fc00::1", "fe80::1", "::ffff:127.0.0.1", "2001:db8::1", "not-an-address",
	]) assert.equal(isPublicAddress(address), false, `classification: ${address}`);
});

test("accepts normal public-intended HTTP and HTTPS document names, no extra authority", () => {
	assert.equal(parsePublicUrl("https://docs.example.org/guide")?.href, "https://docs.example.org/guide");
	assert.equal(parsePublicUrl("http://docs.example.org:80/guide")?.href, "http://docs.example.org/guide");
	for (const url of [
		"file:///document", "ftp://docs.example.org/guide", "https://localhost/", "https://host.local/", "https://host.internal/", "https://host/",
		"http://127.0.0.1/", "http://192.168.0.1/", "http://[::1]/", "http://[::ffff:127.0.0.1]/", "https://8.8.8.8/",
		"https://docs.example.org:8443/", "https://reader:synthetic-secret@docs.example.org/", "https://docs.example.org/?label=synthetic-secret",
		"https://docs.example.org/#section", "https://docs.example.org/white space", "https://docs.example.org/" + "a".repeat(2048),
	]) assert.equal(parsePublicUrl(url), undefined);
});

test("redirect policy permits same-origin targets only", () => {
	const start = parsePublicUrl("https://docs.example.org/guide/start");
	assert.equal(redirectTarget(start, "next")?.href, "https://docs.example.org/guide/next");
	assert.equal(redirectTarget(start, "/index")?.href, "https://docs.example.org/index");
	assert.equal(redirectTarget(start, "https://docs.example.org/other")?.href, "https://docs.example.org/other");
	for (const location of ["", "http://docs.example.org/", "https://other.example.org/", "https://host.local/", "http://127.0.0.1/", "//docs.example.org/", "/?a=b", "/#section"])
		assert.equal(redirectTarget(start, location), undefined);
});
