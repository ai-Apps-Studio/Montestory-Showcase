{ pkgs ? import <nixpkgs> {} }:

pkgs.mkShell {
  # The buildInputs attribute specifies the packages available in the development shell.
  buildInputs = [
    # Existing packages
    pkgs.nodejs_20
    pkgs.firebase-tools

    # Add the Java Development Kit (JDK) required by Firebase Emulators
    pkgs.jdk

    # Add the Stripe CLI
    pkgs.stripe-cli
  ];
}
{ pkgs ? import <nixpkgs> {} }:
# Force environment rebuild v1

pkgs.mkShell {
  # The buildInputs attribute specifies the packages available in the development shell.
  buildInputs = [
    # Existing packages
    pkgs.nodejs_20
    pkgs.firebase-tools

    # Add the Java Development Kit (JDK) required by Firebase Emulators
    pkgs.jdk

    # Add the Stripe CLI
    pkgs.stripe-cli
  ];
}