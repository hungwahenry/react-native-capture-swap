import UIKit

/// Finds the canvas inside a secure text field. UIKit sets the private
/// `CALayer.disableUpdateMask` on it, which keeps its content out of captures.
@objc(CaptureSwapSecureCanvas)
@MainActor
public final class CaptureSwapSecureCanvas: NSObject {
  private static let maskKey = "disableUpdateMask"

  @objc public static func probe() -> Bool {
    let field = UITextField(frame: CGRect(x: 0, y: 0, width: 10, height: 10))
    field.isSecureTextEntry = true
    field.layoutIfNeeded()
    return find(in: field) != nil
  }

  static func find(in field: UITextField) -> UIView? {
    var queue = field.subviews
    while !queue.isEmpty {
      let view = queue.removeFirst()
      if isCaptureExcluded(view.layer) {
        return view
      }
      queue.append(contentsOf: view.subviews)
    }
    return nil
  }

  static func isCaptureExcluded(_ layer: CALayer) -> Bool {
    guard layer.responds(to: NSSelectorFromString(maskKey)) else { return false }
    return ((layer.value(forKey: maskKey) as? NSNumber)?.intValue ?? 0) != 0
  }
}
