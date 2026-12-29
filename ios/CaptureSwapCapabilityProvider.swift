import Foundation

@objc(CaptureSwapCapabilityProvider)
public final class CaptureSwapCapabilityProvider: NSObject {
  @objc public static func capability(secureCanvasAvailable: Bool) -> [String: Any] {
    let v = ProcessInfo.processInfo.operatingSystemVersion
    let platformVersion = "\(v.majorVersion).\(v.minorVersion).\(v.patchVersion)"

    guard secureCanvasAvailable else {
      return [
        "level": "unsupported",
        "substitution": "none",
        "mechanism": "none",
        "reason": "The secure text entry canvas was not found on this iOS version, "
          + "and iOS has no public capture protection API.",
        "platformVersion": platformVersion,
        "experimental": false,
      ]
    }

    var reason = "Visible content is hosted in UIKit's secure text entry canvas. "
      + "This relies on undocumented behaviour that may change in any iOS release."
    #if targetEnvironment(simulator)
    reason += " The Simulator doesn't apply the exclusion; test captures on a device."
    #endif
    return [
      "level": "selective",
      "substitution": "replacement",
      "mechanism": "ios-secure-text-canvas",
      "reason": reason,
      "platformVersion": platformVersion,
      "experimental": true,
    ]
  }
}
