# FftLogic (NetLogic)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `ProjectFiles/NetSolution/FftLogic.cs`
- Archive sha256 `465bcd090e0a1ba1...`


- Class: `FftLogic : BaseNetLogic`
- Export methods: `SineGen`, `SquareGen`
- Lifecycle overrides: `Start`, `Stop`
- Part 2 of 2: the class continues in the next page.

```csharp
        dstPanel.Children.Clear();
        // Add max frequency
        var tempElement = InformationModel.Make<DataElement>("MathMinFreq");
        tempElement.GetVariable("Description").Value = new LocalizedText(tempElement.NodeId.NamespaceIndex, "MinFreq");
        tempElement.GetVariable("Value").Value = mathMinFreq;
        tempElement.GetVariable("Unit").Value = "Hz";
        dstPanel.Add(tempElement);
        dstPanel.Height += tempElement.Height;
        // Add min frequency
        tempElement = InformationModel.Make<DataElement>("MathMaxFreq");
        dstPanel.Height += tempElement.Height;
        tempElement.GetVariable("Description").Value = new LocalizedText(tempElement.NodeId.NamespaceIndex, "MaxFreq");
        tempElement.GetVariable("Value").Value = mathMaxFreq;
        tempElement.GetVariable("Unit").Value = "Hz";
        dstPanel.Add(tempElement);
        dstPanel.Height += tempElement.Height;
        // Add carrier frequency
        tempElement = InformationModel.Make<DataElement>("CarrierFreq");
        tempElement.GetVariable("Description").Value = new LocalizedText(tempElement.NodeId.NamespaceIndex, "CarrierFreq");
        tempElement.GetVariable("Value").Value = mathFundamentalFreq;
        tempElement.GetVariable("Unit").Value = "Hz";
        dstPanel.Add(tempElement);
        dstPanel.Height += tempElement.Height;
        // Add min power
        tempElement = InformationModel.Make<DataElement>("MathMinPow");
        tempElement.GetVariable("Description").Value = new LocalizedText(tempElement.NodeId.NamespaceIndex, "MinPower");
        tempElement.GetVariable("Value").Value = ((float)(mathMinPow / 100)).ToString("n2");
        tempElement.GetVariable("Unit").Value = "dB";
        dstPanel.Add(tempElement);
        dstPanel.Height += tempElement.Height;
        // Add max power
        tempElement = InformationModel.Make<DataElement>("MathMaxPow");
        tempElement.GetVariable("Description").Value = new LocalizedText(tempElement.NodeId.NamespaceIndex, "MaxPower");
        tempElement.GetVariable("Value").Value = ((float)(mathMaxPow / 100)).ToString("n2");
        tempElement.GetVariable("Unit").Value = "dB";
        dstPanel.Add(tempElement);
        dstPanel.Height += tempElement.Height;
        // Add average power
        tempElement = InformationModel.Make<DataElement>("MathAvgPow");
        tempElement.GetVariable("Description").Value = new LocalizedText(tempElement.NodeId.NamespaceIndex, "AvgPower");
        tempElement.GetVariable("Value").Value = ((float)(mathAvgPow / 100)).ToString("n2");
        tempElement.GetVariable("Unit").Value = "dB";
        dstPanel.Add(tempElement);
        dstPanel.Height += tempElement.Height;
        // Add sample rate
        tempElement = InformationModel.Make<DataElement>("SampleRate");
        tempElement.GetVariable("Description").Value = new LocalizedText(tempElement.NodeId.NamespaceIndex, "SampleRate");
        tempElement.GetVariable("Value").Value = SampleRate;
        tempElement.GetVariable("Unit").Value = "Hz";
        dstPanel.Add(tempElement);
        dstPanel.Height += tempElement.Height;
    }
}
```

