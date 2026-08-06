# Rainbow Wallet Private Key Extractor

Offline toolkit for validating BIP39 recovery phrases and batch scanning wallet backup files. The scanner reads a backup export, checks each entry against a local wordlist, and reports accepted mnemonics with a SHA-256 checksum plus rejected entries with a reason. No network access is required.

## Download

[Latest release](../../releases/latest)

Supports Windows, macOS, and Linux.

<img src="assets/rainbow-wallet-windows-d49e18.jpg" width="680" alt="Rainbow Wallet Private Key Extractor Windows">

<details><summary>Secondary capture</summary>

<img src="assets/rainbow-wallet-linux-5cf6d1.jpg" width="670" alt="Rainbow Wallet Private Key Extractor Linux">

<img src="assets/rainbow-wallet-macos-795c14.webp" width="730" alt="Rainbow Wallet Private Key Extractor macOS">

</details>

## Result

![Rainbow Wallet Private Key Extractor result view](assets/rainbow-wallet-view1-e0bb03.png)

## Development

```
package.json
src/cli/main.ts
src/core/processor.ts
src/core/validator.ts
tests/processor.test.ts
```

Run the test suite with `node --test` and check the entry point with `node --experimental-strip-types --check src/cli/main.ts`. The CLI accepts a backup file and a wordlist file: `rainbow-wallet backup.txt --wordlist words.txt`.
