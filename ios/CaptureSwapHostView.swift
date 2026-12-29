import UIKit

/// Hosts the visible content in a secure canvas that captures leave out, revealing the
/// replacement behind it. Without a canvas, the visible content is shown normally.
@objc(CaptureSwapHostView)
public final class CaptureSwapHostView: UIView {
  private let replacementContainer = UIView()
  private let visibleContainer = UIView()

  private let secureField = PassthroughSecureTextField()
  private weak var canvas: UIView?

  @objc public var swapEnabled = true {
    didSet {
      guard swapEnabled != oldValue else { return }
      updateInstallation()
      setNeedsLayout()
    }
  }

  private var isActive = false

  /// Called after every layout pass.
  @objc public var onActiveResolved: ((Bool) -> Void)?

  public override init(frame: CGRect) {
    super.init(frame: frame)
    commonInit()
  }

  public required init?(coder: NSCoder) {
    super.init(coder: coder)
    commonInit()
  }

  private func commonInit() {
    replacementContainer.isUserInteractionEnabled = false
    replacementContainer.accessibilityElementsHidden = true

    secureField.isSecureTextEntry = true
    secureField.borderStyle = .none
    secureField.backgroundColor = .clear
    secureField.tintColor = .clear
    // Let assistive tech reach the visible content instead of a password field.
    secureField.isAccessibilityElement = false
    secureField.accessibilityElements = [visibleContainer]

    addSubview(replacementContainer)
    addSubview(secureField)
    updateInstallation()
  }

  @objc(containerForSlot:)
  public func container(forSlot index: Int) -> UIView {
    precondition(index == 0 || index == 1,
                 "CaptureSwapView expects exactly two children; render it through <CaptureSwap>.")
    return index == 0 ? replacementContainer : visibleContainer
  }

  public override func layoutSubviews() {
    super.layoutSubviews()
    replacementContainer.frame = bounds
    secureField.frame = bounds
    secureField.layoutIfNeeded()
    // UIKit may rebuild the canvas (e.g. on trait changes), so re-check every pass.
    updateInstallation()
    if let parent = visibleContainer.superview, parent !== self {
      visibleContainer.frame = parent.convert(bounds, from: self)
    } else {
      visibleContainer.frame = bounds
    }
    onActiveResolved?(isActive)
  }

  private func updateInstallation() {
    let target: UIView
    if swapEnabled, let canvas = currentCanvas() {
      target = canvas
      isActive = true
    } else {
      target = self
      isActive = false
    }
    if visibleContainer.superview !== target {
      target.addSubview(visibleContainer)
    }
    secureField.isHidden = !isActive
    replacementContainer.isHidden = !isActive
  }

  private func currentCanvas() -> UIView? {
    if let canvas, canvas.isDescendant(of: secureField),
       CaptureSwapSecureCanvas.isCaptureExcluded(canvas.layer) {
      return canvas
    }
    guard let found = CaptureSwapSecureCanvas.find(in: secureField) else {
      canvas = nil
      return nil
    }
    // The canvas must pass touches to React views and never start text interactions.
    found.isUserInteractionEnabled = true
    found.gestureRecognizers?.forEach { $0.isEnabled = false }
    canvas = found
    return found
  }
}

private final class PassthroughSecureTextField: UITextField {
  override var canBecomeFirstResponder: Bool { false }

  override func hitTest(_ point: CGPoint, with event: UIEvent?) -> UIView? {
    let hit = super.hitTest(point, with: event)
    return hit === self ? nil : hit
  }

  override func gestureRecognizerShouldBegin(_ gestureRecognizer: UIGestureRecognizer) -> Bool {
    false
  }

  override func textRect(forBounds bounds: CGRect) -> CGRect { bounds }
  override func editingRect(forBounds bounds: CGRect) -> CGRect { bounds }
  override func placeholderRect(forBounds bounds: CGRect) -> CGRect { bounds }
}
