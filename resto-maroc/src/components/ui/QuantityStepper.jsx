import Icon from './Icon.jsx'

export default function QuantityStepper({
  quantity,
  onIncrement,
  onDecrement,
  decreaseLabel,
  increaseLabel,
  min = 1,
  max = 20,
  disabled = false,
}) {
  return (
    <div className="quantity-stepper">
      <button
        type="button"
        className="quantity-stepper__button"
        onClick={onDecrement}
        aria-label={decreaseLabel}
        disabled={disabled || quantity <= min}
      >
        <Icon name="minus" size={15} />
      </button>
      <span className="quantity-stepper__value" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        className="quantity-stepper__button"
        onClick={onIncrement}
        aria-label={increaseLabel}
        disabled={disabled || quantity >= max}
      >
        <Icon name="plus" size={15} />
      </button>
    </div>
  )
}
