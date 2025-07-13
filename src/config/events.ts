
export interface EventOption {
    value: string;
    label: string;
  }
  
  export interface EventCategory {
    categoryLabel: string;
    options: EventOption[];
  }
  
  export const eventConfiguration: EventCategory[] = [
    {
      categoryLabel: "Major Holidays",
      options: [
        { value: "Christmas", label: "Christmas" },
        { value: "Easter", label: "Easter" },
        { value: "Halloween", label: "Halloween" },
      ],
    },
    {
      categoryLabel: "Personal Events",
      options: [
        { value: "Birthday", label: "Birthday" },
        { value: "Baby_Shower", label: "Baby Shower" },
      ],
    },
  ];
  