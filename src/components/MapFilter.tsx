import { Checkbox } from "@base-ui/react/checkbox";
import { CheckboxGroup } from "@base-ui/react/checkbox-group";
import { RiCheckboxFill } from "react-icons/ri";
import { isPinType, PIN_CATEGORY_LIST, type PinType } from "@/types/pin";

type MapFilterProps = {
  readonly value: readonly PinType[];
  readonly onValueChange: (value: PinType[]) => void;
};

export const MapFilter = ({ value, onValueChange }: MapFilterProps) => {
  return (
    <CheckboxGroup
      aria-label="スポット種別の絞り込み"
      value={[...value]}
      onValueChange={(newValue) => onValueChange(newValue.filter(isPinType))}
      className="fixed bottom-0 left-0 grid py-5 md:px-2"
    >
      {PIN_CATEGORY_LIST.map((category) => (
        <label
          key={category.type}
          htmlFor={category.type}
          className="inline-flex items-center gap-2 rounded-full px-5 py-2 hover:bg-black/10 transition-colors cursor-pointer"
        >
          <Checkbox.Root
            id={category.type}
            name={category.type}
            value={category.type}
            className="bg-white w-5 h-5 rounded-xs shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black/80"
          >
            <Checkbox.Indicator>
              <RiCheckboxFill
                className={`${category.iconColorClass} w-5 h-5`}
                aria-hidden="true"
              />
            </Checkbox.Indicator>
          </Checkbox.Root>
          <span className="text-shadow-md text-shadow-white">
            {category.label}
          </span>
        </label>
      ))}
    </CheckboxGroup>
  );
};
